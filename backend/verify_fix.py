import urllib.request
import urllib.parse
import json

def verify():
    url = "http://127.0.0.1:8001/login"
    data = urllib.parse.urlencode({'username': 'admin@smarthr.io', 'password': 'password123'}).encode()
    
    req = urllib.request.Request(url, data=data)
    try:
        with urllib.request.urlopen(req) as response:
            res_data = json.loads(response.read().decode())
            token = res_data['access_token']
            print(f"Login successful. Token acquired.")
            
            # Now check profile
            profile_url = "http://127.0.0.1:8001/profile"
            profile_req = urllib.request.Request(profile_url)
            profile_req.add_header('Authorization', f'Bearer {token}')
            
            with urllib.request.urlopen(profile_req) as profile_res:
                user = json.loads(profile_res.read().decode())
                print(f"Profile: {user['name']} ({user['email']})")
                print(f"Is HR: {user['is_hr']}")
                
                if user['is_hr']:
                    print("Verification PASSED: Admin user has is_hr=True")
                else:
                    print("Verification FAILED: Admin user has is_hr=False")
                    
    except Exception as e:
        print(f"Verification FAILED with error: {e}")

if __name__ == "__main__":
    verify()
