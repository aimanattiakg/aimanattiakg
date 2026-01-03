from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Config
SECRET_KEY = os.environ.get('JWT_SECRET', 'onebid-secure-key-2025')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24

# Platform Config - Austria Compliant
PARTICIPATION_FEE = 1.01  # Total payment per participation
DIGITAL_CREDIT_VALUE = 1.00  # Guaranteed digital credit
PLATFORM_FEE = 0.01  # Platform service fee
PLATFORM_COMMISSION_RATE = 0.10  # 10% of participation fees go to platform

# Email Verification Config
EMAIL_VERIFICATION_EXPIRE_HOURS = 24
DEMO_MODE_EMAIL = True

security = HTTPBearer()

# Create the main app
app = FastAPI(title="OneBid API - Austria Compliant")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ============ MODELS ============

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    balance: float = 0.0  # For top-up balance
    digital_credits: float = 0.0  # Guaranteed digital credits from participations
    earnings: float = 0.0  # Earnings from campaigns
    email_verified: bool = False
    created_at: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
    verification_required: bool = False
    verification_code: Optional[str] = None

class EmailVerifyRequest(BaseModel):
    email: EmailStr
    code: str

class ResendVerificationRequest(BaseModel):
    email: EmailStr

# Product Details Sub-Model
class ProductDetails(BaseModel):
    size: Optional[str] = None
    weight: Optional[str] = None
    condition: str  # neu, wie_neu, gut, akzeptabel
    color: Optional[str] = None
    brand: Optional[str] = None
    additional_info: Optional[str] = None

# Shipping Info Sub-Model
class ShippingInfo(BaseModel):
    pickup_available: bool = False
    pickup_address: Optional[str] = None
    shipping_available: bool = False
    shipping_cost: Optional[float] = None
    shipping_methods: Optional[str] = None

# Fees and Conditions Sub-Model
class FeesConditions(BaseModel):
    includes_vat: bool = False
    vat_rate: Optional[float] = None
    payment_methods: List[str] = []
    return_policy: Optional[str] = None
    additional_conditions: Optional[str] = None

# Campaign Create Model (NOT Auction)
class CampaignCreate(BaseModel):
    title: str
    description: str
    image_url: str
    end_date: str
    minimum_price: float  # REQUIRED - Mindestpreis
    product_details: Optional[ProductDetails] = None
    shipping_info: Optional[ShippingInfo] = None
    fees_conditions: Optional[FeesConditions] = None

class CampaignResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    description: str
    image_url: Optional[str] = None
    end_date: str
    created_at: str
    creator_id: str
    creator_name: str
    minimum_price: float  # Mindestpreis
    current_total: float = 0.0  # Current collected amount
    status: str  # active, minimum_reached, ended, completed, cancelled
    total_participations: int = 0
    creator_earnings: float = 0.0
    bonus_winner_id: Optional[str] = None
    bonus_winner_name: Optional[str] = None
    bonus_winner_participation_id: Optional[str] = None
    product_details: Optional[dict] = None
    shipping_info: Optional[dict] = None
    fees_conditions: Optional[dict] = None

class ParticipationPurchase(BaseModel):
    campaign_id: str
    quantity: int = 1

class ParticipationResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    participation_number: str  # NOT "ticket number"
    campaign_id: str
    campaign_title: str
    user_id: str
    user_name: str
    purchased_at: str
    digital_credits_received: float  # Guaranteed benefit
    is_bonus_winner: bool = False
    status: str  # active, refunded, transferred

class BalanceTopUp(BaseModel):
    amount: float

class WithdrawRequest(BaseModel):
    amount: float

class PlatformStatsResponse(BaseModel):
    total_service_fees: float
    total_campaigns: int
    total_participations: int
    completed_campaigns: int

# ============ HELPERS ============

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_access_token(user_id: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(hours=ACCESS_TOKEN_EXPIRE_HOURS)
    payload = {"sub": user_id, "exp": expire}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Ungültiger Token")
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="Benutzer nicht gefunden")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token abgelaufen")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Ungültiger Token")

def generate_participation_number() -> str:
    """Generate a participation ID (NOT ticket number)"""
    return f"P{random.randint(100000, 999999)}"

def generate_verification_code() -> str:
    return f"{random.randint(100000, 999999)}"

async def send_verification_email(email: str, code: str, name: str) -> bool:
    if DEMO_MODE_EMAIL:
        logger = logging.getLogger(__name__)
        logger.info(f"[DEMO] Verification code for {email}: {code}")
        return True
    return True

# ============ AUTH ROUTES ============

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(data: UserCreate):
    existing = await db.users.find_one({"email": data.email})
    if existing:
        raise HTTPException(status_code=400, detail="E-Mail bereits registriert")
    
    user_id = str(uuid.uuid4())
    verification_code = generate_verification_code()
    verification_expires = (datetime.now(timezone.utc) + timedelta(hours=EMAIL_VERIFICATION_EXPIRE_HOURS)).isoformat()
    
    user_doc = {
        "id": user_id,
        "email": data.email,
        "password": hash_password(data.password),
        "name": data.name,
        "balance": 10.0,  # Welcome bonus
        "digital_credits": 0.0,  # Credits from participations
        "earnings": 0.0,
        "email_verified": False,
        "verification_code": verification_code,
        "verification_expires": verification_expires,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user_doc)
    
    await send_verification_email(data.email, verification_code, data.name)
    
    token = create_access_token(user_id)
    user_response = UserResponse(
        id=user_id,
        email=data.email,
        name=data.name,
        balance=10.0,
        digital_credits=0.0,
        earnings=0.0,
        email_verified=False,
        created_at=user_doc["created_at"]
    )
    
    return TokenResponse(
        access_token=token, 
        user=user_response,
        verification_required=True,
        verification_code=verification_code if DEMO_MODE_EMAIL else None
    )

@api_router.post("/auth/verify-email")
async def verify_email(data: EmailVerifyRequest):
    user = await db.users.find_one({"email": data.email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="Benutzer nicht gefunden")
    
    if user.get("email_verified"):
        return {"message": "E-Mail bereits bestätigt", "verified": True}
    
    if user.get("verification_code") != data.code:
        raise HTTPException(status_code=400, detail="Ungültiger Bestätigungscode")
    
    expires = datetime.fromisoformat(user.get("verification_expires", "2000-01-01T00:00:00+00:00").replace("Z", "+00:00"))
    if datetime.now(timezone.utc) > expires:
        raise HTTPException(status_code=400, detail="Bestätigungscode abgelaufen")
    
    await db.users.update_one(
        {"email": data.email},
        {"$set": {"email_verified": True}, "$unset": {"verification_code": "", "verification_expires": ""}}
    )
    
    return {"message": "E-Mail erfolgreich bestätigt!", "verified": True}

@api_router.post("/auth/resend-verification")
async def resend_verification(data: ResendVerificationRequest):
    user = await db.users.find_one({"email": data.email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="Benutzer nicht gefunden")
    
    if user.get("email_verified"):
        return {"message": "E-Mail bereits bestätigt", "already_verified": True}
    
    verification_code = generate_verification_code()
    verification_expires = (datetime.now(timezone.utc) + timedelta(hours=EMAIL_VERIFICATION_EXPIRE_HOURS)).isoformat()
    
    await db.users.update_one(
        {"email": data.email},
        {"$set": {"verification_code": verification_code, "verification_expires": verification_expires}}
    )
    
    await send_verification_email(data.email, verification_code, user["name"])
    
    return {
        "message": "Neuer Bestätigungscode gesendet",
        "verification_code": verification_code if DEMO_MODE_EMAIL else None
    }

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(data: UserLogin):
    user = await db.users.find_one({"email": data.email}, {"_id": 0})
    if not user or not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Ungültige Anmeldedaten")
    
    token = create_access_token(user["id"])
    user_response = UserResponse(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        balance=user.get("balance", 0),
        digital_credits=user.get("digital_credits", 0),
        earnings=user.get("earnings", 0),
        email_verified=user.get("email_verified", False),
        created_at=user["created_at"]
    )
    
    verification_required = not user.get("email_verified", False)
    verification_code = None
    if verification_required and DEMO_MODE_EMAIL:
        verification_code = user.get("verification_code")
    
    return TokenResponse(
        access_token=token, 
        user=user_response,
        verification_required=verification_required,
        verification_code=verification_code
    )

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(user = Depends(get_current_user)):
    return UserResponse(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        balance=user.get("balance", 0),
        digital_credits=user.get("digital_credits", 0),
        earnings=user.get("earnings", 0),
        email_verified=user.get("email_verified", False),
        created_at=user["created_at"]
    )

# ============ BALANCE ROUTES ============

@api_router.post("/balance/topup", response_model=UserResponse)
async def topup_balance(data: BalanceTopUp, user = Depends(get_current_user)):
    if data.amount <= 0:
        raise HTTPException(status_code=400, detail="Betrag muss positiv sein")
    
    new_balance = user.get("balance", 0) + data.amount
    await db.users.update_one({"id": user["id"]}, {"$set": {"balance": new_balance}})
    
    return UserResponse(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        balance=new_balance,
        digital_credits=user.get("digital_credits", 0),
        earnings=user.get("earnings", 0),
        email_verified=user.get("email_verified", False),
        created_at=user["created_at"]
    )

@api_router.post("/balance/withdraw", response_model=UserResponse)
async def withdraw_earnings(data: WithdrawRequest, user = Depends(get_current_user)):
    if data.amount <= 0:
        raise HTTPException(status_code=400, detail="Betrag muss positiv sein")
    
    current_earnings = user.get("earnings", 0)
    if data.amount > current_earnings:
        raise HTTPException(status_code=400, detail="Nicht genug Einnahmen")
    
    new_earnings = current_earnings - data.amount
    new_balance = user.get("balance", 0) + data.amount
    
    await db.users.update_one(
        {"id": user["id"]}, 
        {"$set": {"earnings": new_earnings, "balance": new_balance}}
    )
    
    return UserResponse(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        balance=new_balance,
        digital_credits=user.get("digital_credits", 0),
        earnings=new_earnings,
        email_verified=user.get("email_verified", False),
        created_at=user["created_at"]
    )

# ============ CAMPAIGN ROUTES (NOT AUCTION) ============

@api_router.post("/campaigns", response_model=CampaignResponse)
async def create_campaign(data: CampaignCreate, user = Depends(get_current_user)):
    """Create a new product campaign (NOT lottery/auction)"""
    if not user.get("email_verified", False):
        raise HTTPException(status_code=403, detail="Bitte bestätige zuerst deine E-Mail-Adresse")
    
    if not data.image_url:
        raise HTTPException(status_code=400, detail="Produktfoto ist erforderlich")
    
    if data.minimum_price <= 0:
        raise HTTPException(status_code=400, detail="Mindestpreis muss positiv sein")
    
    if data.minimum_price < 10:
        raise HTTPException(status_code=400, detail="Mindestpreis muss mindestens 10€ betragen")
    
    campaign_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    campaign_doc = {
        "id": campaign_id,
        "title": data.title,
        "description": data.description,
        "image_url": data.image_url,
        "end_date": data.end_date,
        "created_at": now,
        "creator_id": user["id"],
        "creator_name": user["name"],
        "minimum_price": data.minimum_price,
        "current_total": 0.0,
        "status": "active",
        "total_participations": 0,
        "creator_earnings": 0.0,
        "bonus_winner_id": None,
        "bonus_winner_name": None,
        "bonus_winner_participation_id": None,
        "product_details": data.product_details.model_dump() if data.product_details else None,
        "shipping_info": data.shipping_info.model_dump() if data.shipping_info else None,
        "fees_conditions": data.fees_conditions.model_dump() if data.fees_conditions else None
    }
    await db.campaigns.insert_one(campaign_doc)
    
    return CampaignResponse(**{k: v for k, v in campaign_doc.items() if k != "_id"})

@api_router.get("/campaigns", response_model=List[CampaignResponse])
async def get_campaigns(status: Optional[str] = None):
    query = {}
    if status:
        query["status"] = status
    
    campaigns = await db.campaigns.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    # Check and update expired campaigns
    now = datetime.now(timezone.utc)
    for campaign in campaigns:
        if campaign["status"] == "active":
            end_date = datetime.fromisoformat(campaign["end_date"].replace("Z", "+00:00"))
            if now > end_date:
                # Check if minimum price was reached
                if campaign["current_total"] >= campaign["minimum_price"]:
                    campaign["status"] = "minimum_reached"
                else:
                    campaign["status"] = "ended"
                await db.campaigns.update_one({"id": campaign["id"]}, {"$set": {"status": campaign["status"]}})
    
    return [CampaignResponse(**c) for c in campaigns]

@api_router.get("/campaigns/{campaign_id}", response_model=CampaignResponse)
async def get_campaign(campaign_id: str):
    campaign = await db.campaigns.find_one({"id": campaign_id}, {"_id": 0})
    if not campaign:
        raise HTTPException(status_code=404, detail="Kampagne nicht gefunden")
    
    # Check if ended
    now = datetime.now(timezone.utc)
    end_date = datetime.fromisoformat(campaign["end_date"].replace("Z", "+00:00"))
    if campaign["status"] == "active" and now > end_date:
        if campaign["current_total"] >= campaign["minimum_price"]:
            campaign["status"] = "minimum_reached"
        else:
            campaign["status"] = "ended"
        await db.campaigns.update_one({"id": campaign_id}, {"$set": {"status": campaign["status"]}})
    
    return CampaignResponse(**campaign)

@api_router.get("/campaigns/{campaign_id}/participations", response_model=List[ParticipationResponse])
async def get_campaign_participations(campaign_id: str):
    participations = await db.participations.find({"campaign_id": campaign_id}, {"_id": 0}).to_list(1000)
    return [ParticipationResponse(**p) for p in participations]

@api_router.post("/campaigns/{campaign_id}/select-bonus-winner", response_model=CampaignResponse)
async def select_bonus_winner(campaign_id: str, user = Depends(get_current_user)):
    """Select bonus winner - only after minimum price reached"""
    campaign = await db.campaigns.find_one({"id": campaign_id}, {"_id": 0})
    if not campaign:
        raise HTTPException(status_code=404, detail="Kampagne nicht gefunden")
    
    if campaign["creator_id"] != user["id"]:
        raise HTTPException(status_code=403, detail="Nur der Ersteller kann den Bonus-Gewinner auswählen")
    
    if campaign["status"] == "completed":
        raise HTTPException(status_code=400, detail="Bonus-Gewinner bereits ausgewählt")
    
    if campaign["current_total"] < campaign["minimum_price"]:
        raise HTTPException(status_code=400, detail="Mindestpreis wurde nicht erreicht")
    
    participations = await db.participations.find({"campaign_id": campaign_id, "status": "active"}, {"_id": 0}).to_list(1000)
    if not participations:
        raise HTTPException(status_code=400, detail="Keine Teilnahmen vorhanden")
    
    # Random bonus winner selection
    winner = random.choice(participations)
    
    # Update campaign
    await db.campaigns.update_one(
        {"id": campaign_id},
        {"$set": {
            "status": "completed",
            "bonus_winner_id": winner["user_id"],
            "bonus_winner_name": winner["user_name"],
            "bonus_winner_participation_id": winner["participation_number"]
        }}
    )
    
    # Mark winning participation
    await db.participations.update_one({"id": winner["id"]}, {"$set": {"is_bonus_winner": True}})
    
    campaign["status"] = "completed"
    campaign["bonus_winner_id"] = winner["user_id"]
    campaign["bonus_winner_name"] = winner["user_name"]
    campaign["bonus_winner_participation_id"] = winner["participation_number"]
    
    return CampaignResponse(**campaign)

@api_router.post("/campaigns/{campaign_id}/cancel", response_model=CampaignResponse)
async def cancel_campaign(campaign_id: str, user = Depends(get_current_user)):
    """Cancel campaign and refund all participants"""
    campaign = await db.campaigns.find_one({"id": campaign_id}, {"_id": 0})
    if not campaign:
        raise HTTPException(status_code=404, detail="Kampagne nicht gefunden")
    
    if campaign["creator_id"] != user["id"]:
        raise HTTPException(status_code=403, detail="Nur der Ersteller kann die Kampagne abbrechen")
    
    if campaign["status"] == "completed":
        raise HTTPException(status_code=400, detail="Abgeschlossene Kampagnen können nicht abgebrochen werden")
    
    # Refund all participants
    participations = await db.participations.find({"campaign_id": campaign_id, "status": "active"}, {"_id": 0}).to_list(1000)
    
    for p in participations:
        # Refund the participation fee to user's balance
        await db.users.update_one(
            {"id": p["user_id"]},
            {"$inc": {"balance": PARTICIPATION_FEE}}
        )
        # Mark participation as refunded
        await db.participations.update_one({"id": p["id"]}, {"$set": {"status": "refunded"}})
    
    # Update campaign status
    await db.campaigns.update_one({"id": campaign_id}, {"$set": {"status": "cancelled"}})
    
    campaign["status"] = "cancelled"
    return CampaignResponse(**campaign)

# ============ PARTICIPATION ROUTES (NOT TICKETS) ============

@api_router.post("/participations/purchase", response_model=List[ParticipationResponse])
async def purchase_participation(data: ParticipationPurchase, user = Depends(get_current_user)):
    """
    Purchase participation in a campaign.
    User pays 1.01€ and receives:
    - 1.00€ in guaranteed digital credits
    - Automatic entry into bonus winner selection
    """
    if not user.get("email_verified", False):
        raise HTTPException(status_code=403, detail="Bitte bestätige zuerst deine E-Mail-Adresse")
    
    campaign = await db.campaigns.find_one({"id": data.campaign_id}, {"_id": 0})
    if not campaign:
        raise HTTPException(status_code=404, detail="Kampagne nicht gefunden")
    
    if campaign["status"] != "active":
        raise HTTPException(status_code=400, detail="Kampagne ist nicht mehr aktiv")
    
    # Check end date
    now = datetime.now(timezone.utc)
    end_date = datetime.fromisoformat(campaign["end_date"].replace("Z", "+00:00"))
    if now > end_date:
        raise HTTPException(status_code=400, detail="Kampagne ist beendet")
    
    # Calculate total cost
    total_cost = data.quantity * PARTICIPATION_FEE  # 1.01€ per participation
    
    if user.get("balance", 0) < total_cost:
        raise HTTPException(status_code=400, detail=f"Nicht genug Guthaben. Benötigt: {total_cost:.2f}€")
    
    # Calculate splits
    digital_credits_total = data.quantity * DIGITAL_CREDIT_VALUE  # 1.00€ per participation
    platform_fee_total = data.quantity * PLATFORM_FEE  # 0.01€ per participation
    creator_share = digital_credits_total * (1 - PLATFORM_COMMISSION_RATE)  # 90% to creator
    platform_share = digital_credits_total * PLATFORM_COMMISSION_RATE + platform_fee_total  # 10% + fees
    
    # Deduct from user balance
    new_balance = user.get("balance", 0) - total_cost
    new_digital_credits = user.get("digital_credits", 0) + digital_credits_total
    
    await db.users.update_one(
        {"id": user["id"]}, 
        {"$set": {"balance": new_balance, "digital_credits": new_digital_credits}}
    )
    
    # Add earnings to creator
    await db.users.update_one(
        {"id": campaign["creator_id"]},
        {"$inc": {"earnings": creator_share}}
    )
    
    # Record platform earnings
    await db.platform_stats.update_one(
        {"type": "earnings"},
        {"$inc": {"total": platform_share, "participations_sold": data.quantity}},
        upsert=True
    )
    
    # Create participations
    participations = []
    for _ in range(data.quantity):
        participation_id = str(uuid.uuid4())
        participation_doc = {
            "id": participation_id,
            "participation_number": generate_participation_number(),
            "campaign_id": data.campaign_id,
            "campaign_title": campaign["title"],
            "user_id": user["id"],
            "user_name": user["name"],
            "purchased_at": now.isoformat(),
            "digital_credits_received": DIGITAL_CREDIT_VALUE,
            "is_bonus_winner": False,
            "status": "active"
        }
        await db.participations.insert_one(participation_doc)
        participations.append(ParticipationResponse(**{k: v for k, v in participation_doc.items() if k != "_id"}))
    
    # Update campaign totals
    new_total = campaign["current_total"] + digital_credits_total
    new_status = campaign["status"]
    if new_total >= campaign["minimum_price"] and campaign["status"] == "active":
        new_status = "minimum_reached"
    
    await db.campaigns.update_one(
        {"id": data.campaign_id},
        {"$inc": {"total_participations": data.quantity, "current_total": digital_credits_total, "creator_earnings": creator_share},
         "$set": {"status": new_status}}
    )
    
    return participations

@api_router.get("/participations/my", response_model=List[ParticipationResponse])
async def get_my_participations(user = Depends(get_current_user)):
    participations = await db.participations.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    return [ParticipationResponse(**p) for p in participations]

# ============ MY CAMPAIGNS ============

@api_router.get("/campaigns/my/created", response_model=List[CampaignResponse])
async def get_my_campaigns(user = Depends(get_current_user)):
    campaigns = await db.campaigns.find({"creator_id": user["id"]}, {"_id": 0}).to_list(100)
    return [CampaignResponse(**c) for c in campaigns]

# ============ PLATFORM INFO ============

@api_router.get("/platform/info")
async def get_platform_info():
    """Return platform pricing and legal information"""
    return {
        "participation_fee": PARTICIPATION_FEE,
        "digital_credit_value": DIGITAL_CREDIT_VALUE,
        "platform_service_fee": PLATFORM_FEE,
        "platform_commission_rate": f"{int(PLATFORM_COMMISSION_RATE * 100)}%",
        "minimum_campaign_price": 10.0,
        "legal_notice": {
            "jurisdiction": "Austria",
            "service_type": "Digital platform service",
            "not_gambling": True,
            "guaranteed_benefit": "Digital credits for every participation",
            "bonus_winner": "Random selection as additional bonus only"
        }
    }

@api_router.get("/platform/stats", response_model=PlatformStatsResponse)
async def get_platform_stats():
    stats = await db.platform_stats.find_one({"type": "earnings"}, {"_id": 0})
    total_campaigns = await db.campaigns.count_documents({})
    completed_campaigns = await db.campaigns.count_documents({"status": "completed"})
    
    return PlatformStatsResponse(
        total_service_fees=stats.get("total", 0) if stats else 0,
        total_campaigns=total_campaigns,
        total_participations=stats.get("participations_sold", 0) if stats else 0,
        completed_campaigns=completed_campaigns
    )

# ============ ROOT ============

@api_router.get("/")
async def root():
    return {"message": "OneBid API - Digital Campaign Platform"}

@api_router.get("/health")
async def health():
    return {"status": "healthy"}

# Include the router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
