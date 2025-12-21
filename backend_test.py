#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime, timedelta
import time

class EuroWunderAPITester:
    def __init__(self, base_url="https://auction-hub-45.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        
    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, auth_required=True):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if auth_required and self.token:
            headers['Authorization'] = f'Bearer {self.token}'
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if not success:
                details += f" (Expected: {expected_status})"
                try:
                    error_data = response.json()
                    details += f" - {error_data.get('detail', 'No error details')}"
                except:
                    details += f" - Response: {response.text[:200]}"
            
            self.log_test(name, success, details)
            
            if success:
                try:
                    return response.json()
                except:
                    return {}
            return None

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return None

    def test_health_check(self):
        """Test basic health endpoint"""
        return self.run_test("Health Check", "GET", "health", 200, auth_required=False)

    def test_user_registration(self):
        """Test user registration"""
        timestamp = int(time.time())
        test_data = {
            "email": f"test{timestamp}@example.com",
            "password": "TestPass123!",
            "name": f"Test User {timestamp}"
        }
        
        result = self.run_test("User Registration", "POST", "auth/register", 200, test_data, auth_required=False)
        
        if result:
            self.token = result.get('access_token')
            self.user_id = result.get('user', {}).get('id')
            
            # Verify user gets 10€ starting balance
            balance = result.get('user', {}).get('balance', 0)
            if balance == 10.0:
                self.log_test("Starting Balance Check", True, f"Balance: {balance}€")
            else:
                self.log_test("Starting Balance Check", False, f"Expected 10€, got {balance}€")
        
        return result

    def test_user_login(self):
        """Test user login with existing credentials"""
        if not hasattr(self, 'test_email'):
            # Create a user first for login test
            timestamp = int(time.time())
            self.test_email = f"logintest{timestamp}@example.com"
            self.test_password = "LoginTest123!"
            
            reg_data = {
                "email": self.test_email,
                "password": self.test_password,
                "name": f"Login Test User {timestamp}"
            }
            
            reg_result = self.run_test("User Registration for Login Test", "POST", "auth/register", 200, reg_data, auth_required=False)
            if not reg_result:
                return None
        
        login_data = {
            "email": self.test_email,
            "password": self.test_password
        }
        
        return self.run_test("User Login", "POST", "auth/login", 200, login_data, auth_required=False)

    def test_get_user_profile(self):
        """Test getting current user profile"""
        return self.run_test("Get User Profile", "GET", "auth/me", 200)

    def test_create_auction(self):
        """Test creating an auction"""
        end_date = (datetime.now() + timedelta(hours=24)).isoformat() + "Z"
        
        auction_data = {
            "title": "Test Auction Item",
            "description": "This is a test auction for a valuable item",
            "end_date": end_date
        }
        
        result = self.run_test("Create Auction", "POST", "auctions", 200, auction_data)
        
        if result:
            self.auction_id = result.get('id')
        
        return result

    def test_list_auctions(self):
        """Test listing all auctions"""
        return self.run_test("List Auctions", "GET", "auctions", 200)

    def test_get_single_auction(self):
        """Test getting a single auction"""
        if hasattr(self, 'auction_id'):
            return self.run_test("Get Single Auction", "GET", f"auctions/{self.auction_id}", 200)
        else:
            self.log_test("Get Single Auction", False, "No auction ID available")
            return None

    def test_purchase_tickets(self):
        """Test purchasing tickets"""
        if hasattr(self, 'auction_id'):
            ticket_data = {
                "auction_id": self.auction_id,
                "quantity": 2
            }
            
            result = self.run_test("Purchase Tickets", "POST", "tickets/purchase", 200, ticket_data)
            
            if result and isinstance(result, list) and len(result) == 2:
                self.log_test("Ticket Quantity Check", True, f"Received {len(result)} tickets")
            elif result:
                self.log_test("Ticket Quantity Check", False, f"Expected 2 tickets, got {len(result) if isinstance(result, list) else 'non-list'}")
            
            return result
        else:
            self.log_test("Purchase Tickets", False, "No auction ID available")
            return None

    def test_get_my_tickets(self):
        """Test getting user's tickets"""
        return self.run_test("Get My Tickets", "GET", "tickets/my", 200)

    def test_balance_topup(self):
        """Test balance top-up (mocked payment)"""
        topup_data = {
            "amount": 5.0
        }
        
        return self.run_test("Balance Top-up", "POST", "balance/topup", 200, topup_data)

    def test_draw_winner(self):
        """Test drawing winner (only creator can do this)"""
        if hasattr(self, 'auction_id'):
            return self.run_test("Draw Winner", "POST", f"auctions/{self.auction_id}/draw-winner", 200)
        else:
            self.log_test("Draw Winner", False, "No auction ID available")
            return None

    def test_get_my_created_auctions(self):
        """Test getting auctions created by current user"""
        return self.run_test("Get My Created Auctions", "GET", "auctions/my/created", 200)

    def run_all_tests(self):
        """Run all API tests in sequence"""
        print("🚀 Starting 1EuroWunder API Tests...")
        print(f"Testing against: {self.base_url}")
        print("=" * 60)
        
        # Basic health check
        self.test_health_check()
        
        # Authentication tests
        self.test_user_registration()
        self.test_user_login()
        
        if self.token:
            print(f"\n🔑 Authentication successful, token acquired")
            
            # User profile test
            self.test_get_user_profile()
            
            # Auction tests
            self.test_create_auction()
            self.test_list_auctions()
            self.test_get_single_auction()
            self.test_get_my_created_auctions()
            
            # Ticket tests
            self.test_purchase_tickets()
            self.test_get_my_tickets()
            
            # Balance tests
            self.test_balance_topup()
            
            # Winner drawing test
            self.test_draw_winner()
        else:
            print("❌ Authentication failed, skipping authenticated tests")
        
        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print(f"⚠️  {self.tests_run - self.tests_passed} tests failed")
            return 1

def main():
    tester = EuroWunderAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())