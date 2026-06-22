#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime
from typing import Dict, List, Optional

class ComersemAPITester:
    def __init__(self, base_url: str = "https://sleek-shop-mx.preview.emergentagent.com"):
        self.base_url = base_url.rstrip('/')
        self.token = None
        self.admin_token = None
        self.test_user_id = None
        self.test_product_id = None
        self.test_order_id = None
        self.test_quote_id = None
        
        # Test counters
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        self.passed_tests = []

    def log_result(self, test_name: str, success: bool, details: str = ""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            self.passed_tests.append(test_name)
            print(f"✅ {test_name}: PASSED {details}")
        else:
            self.failed_tests.append({"test": test_name, "details": details})
            print(f"❌ {test_name}: FAILED {details}")

    def make_request(self, method: str, endpoint: str, data: dict = None, auth_token: str = None) -> tuple:
        """Make HTTP request to API"""
        url = f"{self.base_url}/api/{endpoint.lstrip('/')}"
        headers = {'Content-Type': 'application/json'}
        
        if auth_token:
            headers['Authorization'] = f'Bearer {auth_token}'
        elif self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        try:
            if method.upper() == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method.upper() == 'POST':
                response = requests.post(url, headers=headers, json=data, timeout=10)
            elif method.upper() == 'PUT':
                response = requests.put(url, headers=headers, json=data, timeout=10)
            elif method.upper() == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)
            else:
                return False, {"error": f"Unsupported method: {method}"}

            try:
                json_response = response.json()
            except:
                json_response = {"raw_response": response.text}

            return response.status_code, json_response
            
        except requests.exceptions.RequestException as e:
            return 0, {"error": str(e)}

    def test_health_endpoint(self):
        """Test basic connectivity via products endpoint"""
        try:
            # Use products endpoint since health endpoint is not at /api/health
            response = requests.get(f"{self.base_url}/api/products", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                products = response.json()
                details += f", Products available: {len(products) if isinstance(products, list) else 0}"
            self.log_result("API Connectivity Check", success, details)
            return success
        except Exception as e:
            self.log_result("API Connectivity Check", False, f"Error: {str(e)}")
            return False

    def test_user_registration(self):
        """Test user registration"""
        timestamp = datetime.now().strftime("%H%M%S")
        user_data = {
            "email": f"test_user_{timestamp}@example.com",
            "password": "TestPassword123!",
            "full_name": "Test User",
            "company_name": "Test Company",
            "phone": "1234567890",
            "address": "Test Address 123"
        }

        status_code, response = self.make_request('POST', '/auth/register', user_data)
        success = status_code == 200
        
        if success:
            self.test_user_id = response.get('id')
            details = f"User ID: {self.test_user_id}"
        else:
            details = f"Status: {status_code}, Error: {response.get('detail', response)}"

        self.log_result("User Registration", success, details)
        return success, user_data

    def test_user_login(self, email: str, password: str, is_admin: bool = False):
        """Test user login"""
        login_data = {"email": email, "password": password}
        status_code, response = self.make_request('POST', '/auth/login', login_data)
        success = status_code == 200

        if success:
            token = response.get('access_token')
            user_data = response.get('user', {})
            
            if is_admin:
                self.admin_token = token
                details = f"Admin login successful. Role: {user_data.get('role')}"
            else:
                self.token = token
                details = f"User login successful. Role: {user_data.get('role')}"
        else:
            details = f"Status: {status_code}, Error: {response.get('detail', response)}"

        test_name = "Admin Login" if is_admin else "User Login"
        self.log_result(test_name, success, details)
        return success

    def test_get_user_profile(self):
        """Test get current user profile"""
        if not self.token:
            self.log_result("Get User Profile", False, "No auth token available")
            return False

        status_code, response = self.make_request('GET', '/auth/me')
        success = status_code == 200
        
        if success:
            details = f"User ID: {response.get('id')}, Email: {response.get('email')}"
        else:
            details = f"Status: {status_code}, Error: {response.get('detail', response)}"

        self.log_result("Get User Profile", success, details)
        return success

    def test_get_products(self):
        """Test get all products"""
        status_code, response = self.make_request('GET', '/products')
        success = status_code == 200
        
        if success:
            products = response if isinstance(response, list) else []
            if products:
                self.test_product_id = products[0].get('id')
            details = f"Found {len(products)} products"
        else:
            details = f"Status: {status_code}, Error: {response.get('detail', response)}"

        self.log_result("Get Products", success, details)
        return success

    def test_get_product_by_id(self):
        """Test get specific product"""
        if not self.test_product_id:
            self.log_result("Get Product by ID", False, "No product ID available")
            return False

        status_code, response = self.make_request('GET', f'/products/{self.test_product_id}')
        success = status_code == 200
        
        if success:
            details = f"Product: {response.get('name')}, Price: ${response.get('price')}"
        else:
            details = f"Status: {status_code}, Error: {response.get('detail', response)}"

        self.log_result("Get Product by ID", success, details)
        return success

    def test_get_products_by_category(self):
        """Test get products by category"""
        status_code, response = self.make_request('GET', '/products?category=Verticales')
        success = status_code == 200
        
        if success:
            products = response if isinstance(response, list) else []
            details = f"Found {len(products)} vertical products"
        else:
            details = f"Status: {status_code}, Error: {response.get('detail', response)}"

        self.log_result("Get Products by Category", success, details)
        return success

    def test_get_featured_products(self):
        """Test get featured products"""
        status_code, response = self.make_request('GET', '/products?featured=true')
        success = status_code == 200
        
        if success:
            products = response if isinstance(response, list) else []
            details = f"Found {len(products)} featured products"
        else:
            details = f"Status: {status_code}, Error: {response.get('detail', response)}"

        self.log_result("Get Featured Products", success, details)
        return success

    def test_cart_operations(self):
        """Test cart CRUD operations"""
        if not self.token or not self.test_product_id:
            self.log_result("Cart Operations", False, "Missing auth token or product ID")
            return False

        # Get empty cart
        status_code, response = self.make_request('GET', '/cart')
        cart_success = status_code == 200
        
        if not cart_success:
            self.log_result("Get Cart", False, f"Status: {status_code}")
            return False

        # Add item to cart
        cart_item = {
            "product_id": self.test_product_id,
            "quantity": 2,
            "price": 15999.00
        }
        
        status_code, response = self.make_request('POST', '/cart', cart_item)
        add_success = status_code == 200
        
        if add_success:
            # Get cart with items
            status_code, response = self.make_request('GET', '/cart')
            get_success = status_code == 200 and len(response.get('items', [])) > 0
            
            if get_success:
                # Remove item from cart
                status_code, response = self.make_request('DELETE', f'/cart/{self.test_product_id}')
                remove_success = status_code == 200
                
                details = f"Add: {add_success}, Get: {get_success}, Remove: {remove_success}"
                self.log_result("Cart Operations", remove_success, details)
                return remove_success
            else:
                self.log_result("Cart Operations", False, "Failed to get cart with items")
                return False
        else:
            self.log_result("Cart Operations", False, f"Failed to add item. Status: {status_code}")
            return False

    def test_order_creation(self):
        """Test order creation"""
        if not self.token or not self.test_product_id:
            self.log_result("Order Creation", False, "Missing auth token or product ID")
            return False

        order_data = {
            "user_id": self.test_user_id or "test_user",
            "items": [{
                "product_id": self.test_product_id,
                "product_name": "Test Product",
                "quantity": 1,
                "price": 15999.00
            }],
            "total": 15999.00,
            "shipping_address": "Test Shipping Address 123",
            "payment_method": "mercadopago"
        }

        status_code, response = self.make_request('POST', '/orders', order_data)
        success = status_code == 200
        
        if success:
            self.test_order_id = response.get('id')
            details = f"Order ID: {self.test_order_id}, Status: {response.get('status')}"
        else:
            details = f"Status: {status_code}, Error: {response.get('detail', response)}"

        self.log_result("Order Creation", success, details)
        return success

    def test_get_user_orders(self):
        """Test get user orders"""
        if not self.token:
            self.log_result("Get User Orders", False, "No auth token available")
            return False

        status_code, response = self.make_request('GET', '/orders')
        success = status_code == 200
        
        if success:
            orders = response if isinstance(response, list) else []
            details = f"Found {len(orders)} orders"
        else:
            details = f"Status: {status_code}, Error: {response.get('detail', response)}"

        self.log_result("Get User Orders", success, details)
        return success

    def test_quote_creation(self):
        """Test quote creation"""
        if not self.token or not self.test_product_id:
            self.log_result("Quote Creation", False, "Missing auth token or product ID")
            return False

        quote_data = {
            "user_id": self.test_user_id or "test_user",
            "items": [{
                "product_id": self.test_product_id,
                "product_name": "Test Product for Quote",
                "quantity": 5
            }],
            "message": "Need bulk pricing for restaurant chain"
        }

        status_code, response = self.make_request('POST', '/quotes', quote_data)
        success = status_code == 200
        
        if success:
            self.test_quote_id = response.get('id')
            details = f"Quote ID: {self.test_quote_id}, Status: {response.get('status')}"
        else:
            details = f"Status: {status_code}, Error: {response.get('detail', response)}"

        self.log_result("Quote Creation", success, details)
        return success

    def test_get_user_quotes(self):
        """Test get user quotes"""
        if not self.token:
            self.log_result("Get User Quotes", False, "No auth token available")
            return False

        status_code, response = self.make_request('GET', '/quotes')
        success = status_code == 200
        
        if success:
            quotes = response if isinstance(response, list) else []
            details = f"Found {len(quotes)} quotes"
        else:
            details = f"Status: {status_code}, Error: {response.get('detail', response)}"

        self.log_result("Get User Quotes", success, details)
        return success

    def test_admin_get_all_orders(self):
        """Test admin get all orders"""
        if not self.admin_token:
            self.log_result("Admin Get All Orders", False, "No admin token available")
            return False

        status_code, response = self.make_request('GET', '/admin/orders', auth_token=self.admin_token)
        success = status_code == 200
        
        if success:
            orders = response if isinstance(response, list) else []
            details = f"Found {len(orders)} total orders"
        else:
            details = f"Status: {status_code}, Error: {response.get('detail', response)}"

        self.log_result("Admin Get All Orders", success, details)
        return success

    def test_admin_get_all_quotes(self):
        """Test admin get all quotes"""
        if not self.admin_token:
            self.log_result("Admin Get All Quotes", False, "No admin token available")
            return False

        status_code, response = self.make_request('GET', '/admin/quotes', auth_token=self.admin_token)
        success = status_code == 200
        
        if success:
            quotes = response if isinstance(response, list) else []
            details = f"Found {len(quotes)} total quotes"
        else:
            details = f"Status: {status_code}, Error: {response.get('detail', response)}"

        self.log_result("Admin Get All Quotes", success, details)
        return success

    def test_admin_product_crud(self):
        """Test admin product CRUD operations"""
        if not self.admin_token:
            self.log_result("Admin Product CRUD", False, "No admin token available")
            return False

        # Create product
        new_product = {
            "name": "Test Product API",
            "model": "TEST-001",
            "category": "Test Category",
            "description": "Test product created via API",
            "features": ["Test feature 1", "Test feature 2"],
            "price": 9999.99,
            "image_url": "https://example.com/test.jpg",
            "stock": 5,
            "is_featured": False
        }

        status_code, response = self.make_request('POST', '/products', new_product, auth_token=self.admin_token)
        create_success = status_code == 200
        
        if not create_success:
            details = f"Create failed. Status: {status_code}, Error: {response.get('detail', response)}"
            self.log_result("Admin Product CRUD", False, details)
            return False

        created_product_id = response.get('id')
        print(f"   DEBUG: Created product ID: {created_product_id}")
        
        # Update product
        update_data = {
            "price": 8888.88,
            "stock": 10
        }
        
        status_code, response = self.make_request('PUT', f'/products/{created_product_id}', update_data, auth_token=self.admin_token)
        update_success = status_code == 200
        
        if not update_success:
            print(f"   DEBUG: Update failed. Status: {status_code}, Response: {response}")
        
        # Delete product
        status_code, response = self.make_request('DELETE', f'/products/{created_product_id}', auth_token=self.admin_token)
        delete_success = status_code == 200

        if not delete_success:
            print(f"   DEBUG: Delete failed. Status: {status_code}, Response: {response}")

        details = f"Create: {create_success}, Update: {update_success}, Delete: {delete_success}"
        overall_success = create_success and update_success and delete_success
        self.log_result("Admin Product CRUD", overall_success, details)
        return overall_success

    def run_all_tests(self):
        """Run all tests in sequence"""
        print("🚀 Starting Comersem E-commerce API Tests")
        print("=" * 60)

        # Basic connectivity
        if not self.test_health_endpoint():
            print("❌ API connectivity check failed. Stopping tests.")
            return False

        # User authentication flow
        success, user_data = self.test_user_registration()
        if success:
            self.test_user_login(user_data['email'], user_data['password'])
            self.test_get_user_profile()

        # Admin authentication
        self.test_user_login("admin@comersem.com.mx", "admin123", is_admin=True)

        # Product tests
        self.test_get_products()
        self.test_get_product_by_id()
        self.test_get_products_by_category()
        self.test_get_featured_products()

        # Cart tests (requires user auth)
        if self.token:
            self.test_cart_operations()

        # Order tests (requires user auth)
        if self.token:
            self.test_order_creation()
            self.test_get_user_orders()

        # Quote tests (requires user auth)
        if self.token:
            self.test_quote_creation()
            self.test_get_user_quotes()

        # Admin tests (requires admin auth)
        if self.admin_token:
            self.test_admin_get_all_orders()
            self.test_admin_get_all_quotes()
            self.test_admin_product_crud()

        # Print summary
        self.print_summary()
        return self.tests_passed == self.tests_run

    def print_summary(self):
        """Print test summary"""
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        print(f"✅ Tests Passed: {self.tests_passed}")
        print(f"❌ Tests Failed: {len(self.failed_tests)}")
        print(f"📈 Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%")

        if self.failed_tests:
            print("\n❌ FAILED TESTS:")
            for i, failure in enumerate(self.failed_tests, 1):
                print(f"  {i}. {failure['test']}: {failure['details']}")

        if self.passed_tests:
            print(f"\n✅ PASSED TESTS: {', '.join(self.passed_tests)}")

def main():
    """Main test execution"""
    try:
        tester = ComersemAPITester()
        success = tester.run_all_tests()
        
        return 0 if success else 1
        
    except KeyboardInterrupt:
        print("\n🛑 Tests interrupted by user")
        return 1
    except Exception as e:
        print(f"\n💥 Unexpected error: {str(e)}")
        return 1

if __name__ == "__main__":
    sys.exit(main())