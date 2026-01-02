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
SECRET_KEY = os.environ.get('JWT_SECRET', 'supersecretkey1eurowunder2025')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24

# Platform Commission (10%)
PLATFORM_COMMISSION_RATE = 0.10
TICKET_PRICE = 1.0

# Email Verification Config
EMAIL_VERIFICATION_EXPIRE_HOURS = 24
DEMO_MODE_EMAIL = True  # Set to False when using real email service

security = HTTPBearer()

# Create the main app
app = FastAPI(title="1EuroWunder API")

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
    balance: float = 0.0
    earnings: float = 0.0
    email_verified: bool = False
    created_at: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
    verification_required: bool = False
    verification_code: Optional[str] = None  # Only in demo mode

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
    shipping_methods: Optional[str] = None  # Post, DHL, etc.

# Fees and Conditions Sub-Model
class FeesConditions(BaseModel):
    includes_vat: bool = False
    vat_rate: Optional[float] = None  # e.g., 20 for 20%
    payment_methods: List[str] = []  # bar, überweisung, paypal
    return_policy: Optional[str] = None
    additional_conditions: Optional[str] = None

class AuctionCreate(BaseModel):
    title: str
    description: str
    image_url: str  # Required - can be URL or base64 data
    end_date: str  # ISO format
    # New fields
    product_details: Optional[ProductDetails] = None
    shipping_info: Optional[ShippingInfo] = None
    fees_conditions: Optional[FeesConditions] = None

class AuctionResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    description: str
    image_url: Optional[str] = None
    end_date: str
    created_at: str
    creator_id: str
    creator_name: str
    # New fields
    product_details: Optional[dict] = None
    shipping_info: Optional[dict] = None
    fees_conditions: Optional[dict] = None
    status: str  # active, ended, winner_selected
    total_tickets: int = 0
    earnings: float = 0.0  # Einnahmen für den Ersteller (nach Provision)
    winner_ticket: Optional[str] = None
    winner_name: Optional[str] = None

class TicketPurchase(BaseModel):
    auction_id: str
    quantity: int = 1

class TicketResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    number: str
    auction_id: str
    auction_title: str
    user_id: str
    user_name: str
    purchased_at: str
    is_winner: bool = False

class BalanceTopUp(BaseModel):
    amount: float

class WithdrawRequest(BaseModel):
    amount: float

class PlatformStatsResponse(BaseModel):
    total_earnings: float
    total_auctions: int
    total_tickets_sold: int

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

def generate_ticket_number() -> str:
    return f"{random.randint(100000, 999999)}"

def generate_verification_code() -> str:
    """Generate a 6-digit verification code"""
    return f"{random.randint(100000, 999999)}"

async def send_verification_email(email: str, code: str, name: str) -> bool:
    """
    Send verification email. 
    In DEMO_MODE_EMAIL=True, just logs the code.
    Later: integrate with Resend/SendGrid
    """
    if DEMO_MODE_EMAIL:
        logger.info(f"[DEMO] Verification code for {email}: {code}")
        return True
    
    # TODO: Implement real email sending with Resend/SendGrid
    # Example for Resend:
    # import resend
    # resend.api_key = os.environ.get('RESEND_API_KEY')
    # resend.Emails.send({
    #     "from": "noreply@1eurowunder.com",
    #     "to": email,
    #     "subject": "Bestätige deine E-Mail - 1EuroWunder",
    #     "html": f"<h1>Hallo {name}!</h1><p>Dein Code: <strong>{code}</strong></p>"
    # })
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
        "balance": 10.0,
        "earnings": 0.0,
        "email_verified": False,
        "verification_code": verification_code,
        "verification_expires": verification_expires,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user_doc)
    
    # Send verification email
    await send_verification_email(data.email, verification_code, data.name)
    
    token = create_access_token(user_id)
    user_response = UserResponse(
        id=user_id,
        email=data.email,
        name=data.name,
        balance=10.0,
        earnings=0.0,
        email_verified=False,
        created_at=user_doc["created_at"]
    )
    
    # In demo mode, return the code so frontend can display it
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
    
    # Check if code matches
    if user.get("verification_code") != data.code:
        raise HTTPException(status_code=400, detail="Ungültiger Bestätigungscode")
    
    # Check if code expired
    expires = datetime.fromisoformat(user.get("verification_expires", "2000-01-01T00:00:00+00:00").replace("Z", "+00:00"))
    if datetime.now(timezone.utc) > expires:
        raise HTTPException(status_code=400, detail="Bestätigungscode abgelaufen. Bitte neuen Code anfordern.")
    
    # Mark as verified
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
    
    # Generate new code
    verification_code = generate_verification_code()
    verification_expires = (datetime.now(timezone.utc) + timedelta(hours=EMAIL_VERIFICATION_EXPIRE_HOURS)).isoformat()
    
    await db.users.update_one(
        {"email": data.email},
        {"$set": {"verification_code": verification_code, "verification_expires": verification_expires}}
    )
    
    # Send new verification email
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
        earnings=user.get("earnings", 0),
        email_verified=user.get("email_verified", False),
        created_at=user["created_at"]
    )
    
    # If not verified, include verification info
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
        earnings=user.get("earnings", 0),
        email_verified=user.get("email_verified", False),
        created_at=user["created_at"]
    )

# ============ BALANCE ROUTES ============

@api_router.post("/balance/topup", response_model=UserResponse)
async def topup_balance(data: BalanceTopUp, user = Depends(get_current_user)):
    """Mock payment - adds balance to user account"""
    if data.amount <= 0:
        raise HTTPException(status_code=400, detail="Betrag muss positiv sein")
    
    new_balance = user.get("balance", 0) + data.amount
    await db.users.update_one({"id": user["id"]}, {"$set": {"balance": new_balance}})
    
    return UserResponse(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        balance=new_balance,
        earnings=user.get("earnings", 0),
        email_verified=user.get("email_verified", False),
        created_at=user["created_at"]
    )

@api_router.post("/balance/withdraw", response_model=UserResponse)
async def withdraw_earnings(data: WithdrawRequest, user = Depends(get_current_user)):
    """Auszahlung der Einnahmen (Demo-Modus)"""
    if data.amount <= 0:
        raise HTTPException(status_code=400, detail="Betrag muss positiv sein")
    
    current_earnings = user.get("earnings", 0)
    if data.amount > current_earnings:
        raise HTTPException(status_code=400, detail="Nicht genug Einnahmen zum Auszahlen")
    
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
        earnings=new_earnings,
        email_verified=user.get("email_verified", False),
        created_at=user["created_at"]
    )

# ============ AUCTION ROUTES ============

@api_router.post("/auctions", response_model=AuctionResponse)
async def create_auction(data: AuctionCreate, user = Depends(get_current_user)):
    # Require email verification to create auctions
    if not user.get("email_verified", False):
        raise HTTPException(status_code=403, detail="Bitte bestätige zuerst deine E-Mail-Adresse")
    
    if not data.image_url:
        raise HTTPException(status_code=400, detail="Produktfoto ist erforderlich")
    
    auction_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    auction_doc = {
        "id": auction_id,
        "title": data.title,
        "description": data.description,
        "image_url": data.image_url,
        "end_date": data.end_date,
        "created_at": now,
        "creator_id": user["id"],
        "creator_name": user["name"],
        "status": "active",
        "total_tickets": 0,
        "earnings": 0.0,
        "winner_ticket": None,
        "winner_name": None,
        # New detailed fields
        "product_details": data.product_details.model_dump() if data.product_details else None,
        "shipping_info": data.shipping_info.model_dump() if data.shipping_info else None,
        "fees_conditions": data.fees_conditions.model_dump() if data.fees_conditions else None
    }
    await db.auctions.insert_one(auction_doc)
    
    return AuctionResponse(**{k: v for k, v in auction_doc.items() if k != "_id"})

@api_router.get("/auctions", response_model=List[AuctionResponse])
async def get_auctions(status: Optional[str] = None):
    query = {}
    if status:
        query["status"] = status
    
    auctions = await db.auctions.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    # Check and update expired auctions
    now = datetime.now(timezone.utc)
    for auction in auctions:
        if auction["status"] == "active":
            end_date = datetime.fromisoformat(auction["end_date"].replace("Z", "+00:00"))
            if now > end_date:
                auction["status"] = "ended"
                await db.auctions.update_one({"id": auction["id"]}, {"$set": {"status": "ended"}})
    
    return [AuctionResponse(**a) for a in auctions]

@api_router.get("/auctions/{auction_id}", response_model=AuctionResponse)
async def get_auction(auction_id: str):
    auction = await db.auctions.find_one({"id": auction_id}, {"_id": 0})
    if not auction:
        raise HTTPException(status_code=404, detail="Auktion nicht gefunden")
    
    # Check if ended
    now = datetime.now(timezone.utc)
    end_date = datetime.fromisoformat(auction["end_date"].replace("Z", "+00:00"))
    if auction["status"] == "active" and now > end_date:
        auction["status"] = "ended"
        await db.auctions.update_one({"id": auction_id}, {"$set": {"status": "ended"}})
    
    return AuctionResponse(**auction)

@api_router.get("/auctions/{auction_id}/tickets", response_model=List[TicketResponse])
async def get_auction_tickets(auction_id: str):
    tickets = await db.tickets.find({"auction_id": auction_id}, {"_id": 0}).to_list(1000)
    return [TicketResponse(**t) for t in tickets]

@api_router.post("/auctions/{auction_id}/draw-winner", response_model=AuctionResponse)
async def draw_winner(auction_id: str, user = Depends(get_current_user)):
    auction = await db.auctions.find_one({"id": auction_id}, {"_id": 0})
    if not auction:
        raise HTTPException(status_code=404, detail="Auktion nicht gefunden")
    
    if auction["creator_id"] != user["id"]:
        raise HTTPException(status_code=403, detail="Nur der Ersteller kann den Gewinner ziehen")
    
    if auction["status"] == "winner_selected":
        raise HTTPException(status_code=400, detail="Gewinner bereits ausgewählt")
    
    tickets = await db.tickets.find({"auction_id": auction_id}, {"_id": 0}).to_list(1000)
    if not tickets:
        raise HTTPException(status_code=400, detail="Keine Tickets verkauft")
    
    # Random winner
    winner_ticket = random.choice(tickets)
    
    # Update auction
    await db.auctions.update_one(
        {"id": auction_id},
        {"$set": {
            "status": "winner_selected",
            "winner_ticket": winner_ticket["number"],
            "winner_name": winner_ticket["user_name"]
        }}
    )
    
    # Mark winning ticket
    await db.tickets.update_one({"id": winner_ticket["id"]}, {"$set": {"is_winner": True}})
    
    auction["status"] = "winner_selected"
    auction["winner_ticket"] = winner_ticket["number"]
    auction["winner_name"] = winner_ticket["user_name"]
    
    return AuctionResponse(**auction)

# ============ TICKET ROUTES ============

@api_router.post("/tickets/purchase", response_model=List[TicketResponse])
async def purchase_tickets(data: TicketPurchase, user = Depends(get_current_user)):
    # Require email verification to purchase tickets
    if not user.get("email_verified", False):
        raise HTTPException(status_code=403, detail="Bitte bestätige zuerst deine E-Mail-Adresse")
    
    auction = await db.auctions.find_one({"id": data.auction_id}, {"_id": 0})
    if not auction:
        raise HTTPException(status_code=404, detail="Auktion nicht gefunden")
    
    if auction["status"] != "active":
        raise HTTPException(status_code=400, detail="Auktion ist nicht mehr aktiv")
    
    # Check end date
    now = datetime.now(timezone.utc)
    end_date = datetime.fromisoformat(auction["end_date"].replace("Z", "+00:00"))
    if now > end_date:
        raise HTTPException(status_code=400, detail="Auktion ist beendet")
    
    # Check balance (1€ per ticket)
    cost = data.quantity * TICKET_PRICE
    if user.get("balance", 0) < cost:
        raise HTTPException(status_code=400, detail="Nicht genug Guthaben")
    
    # Calculate commission split
    creator_share_per_ticket = TICKET_PRICE * (1 - PLATFORM_COMMISSION_RATE)  # 0.90€
    platform_share_per_ticket = TICKET_PRICE * PLATFORM_COMMISSION_RATE  # 0.10€
    total_creator_earnings = data.quantity * creator_share_per_ticket
    total_platform_earnings = data.quantity * platform_share_per_ticket
    
    # Deduct balance from buyer
    new_balance = user.get("balance", 0) - cost
    await db.users.update_one({"id": user["id"]}, {"$set": {"balance": new_balance}})
    
    # Add earnings to creator
    await db.users.update_one(
        {"id": auction["creator_id"]},
        {"$inc": {"earnings": total_creator_earnings}}
    )
    
    # Record platform earnings
    await db.platform_stats.update_one(
        {"type": "earnings"},
        {"$inc": {"total": total_platform_earnings, "tickets_sold": data.quantity}},
        upsert=True
    )
    
    # Create tickets
    tickets = []
    for _ in range(data.quantity):
        ticket_id = str(uuid.uuid4())
        ticket_doc = {
            "id": ticket_id,
            "number": generate_ticket_number(),
            "auction_id": data.auction_id,
            "auction_title": auction["title"],
            "user_id": user["id"],
            "user_name": user["name"],
            "purchased_at": now.isoformat(),
            "is_winner": False
        }
        await db.tickets.insert_one(ticket_doc)
        tickets.append(TicketResponse(**{k: v for k, v in ticket_doc.items() if k != "_id"}))
    
    # Update auction ticket count and earnings
    await db.auctions.update_one(
        {"id": data.auction_id},
        {"$inc": {"total_tickets": data.quantity, "earnings": total_creator_earnings}}
    )
    
    return tickets

@api_router.get("/tickets/my", response_model=List[TicketResponse])
async def get_my_tickets(user = Depends(get_current_user)):
    tickets = await db.tickets.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    return [TicketResponse(**t) for t in tickets]

# ============ MY AUCTIONS ============

@api_router.get("/auctions/my/created", response_model=List[AuctionResponse])
async def get_my_auctions(user = Depends(get_current_user)):
    auctions = await db.auctions.find({"creator_id": user["id"]}, {"_id": 0}).to_list(100)
    return [AuctionResponse(**a) for a in auctions]

# ============ ROOT ============

@api_router.get("/")
async def root():
    return {"message": "1EuroWunder API - Willkommen!"}

@api_router.get("/health")
async def health():
    return {"status": "healthy"}

@api_router.get("/platform/stats", response_model=PlatformStatsResponse)
async def get_platform_stats():
    """Plattform-Statistiken (öffentlich)"""
    stats = await db.platform_stats.find_one({"type": "earnings"}, {"_id": 0})
    total_auctions = await db.auctions.count_documents({})
    
    return PlatformStatsResponse(
        total_earnings=stats.get("total", 0) if stats else 0,
        total_auctions=total_auctions,
        total_tickets_sold=stats.get("tickets_sold", 0) if stats else 0
    )

@api_router.get("/platform/commission")
async def get_commission_info():
    """Provisions-Information"""
    return {
        "commission_rate": PLATFORM_COMMISSION_RATE,
        "commission_percentage": f"{int(PLATFORM_COMMISSION_RATE * 100)}%",
        "ticket_price": TICKET_PRICE,
        "creator_earnings_per_ticket": TICKET_PRICE * (1 - PLATFORM_COMMISSION_RATE),
        "platform_earnings_per_ticket": TICKET_PRICE * PLATFORM_COMMISSION_RATE
    }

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
