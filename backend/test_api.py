import urllib.request
import json

def post(url, data):
    req = urllib.request.Request(url, method="POST")
    req.add_header("Content-Type", "application/json")
    json_data = json.dumps(data).encode("utf-8")
    try:
        with urllib.request.urlopen(req, data=json_data) as response:
            print("Status:", response.status)
            print("Response:", response.read().decode())
    except urllib.error.HTTPError as e:
        print("Status:", e.code)
        print("Response:", e.read().decode())

url1 = "http://localhost:8080/api/auth/register"
data1 = {
    "full_name": "Test Student 2",
    "email": "test_student_edu_2@example.com",
    "password": "password123",
    "education_level": "Tiểu học"
}
print("Register:")
post(url1, data1)

url2 = "http://localhost:8080/api/auth/request-teacher"
data2 = {
    "full_name": "Test Teacher 2",
    "email": "test_teacher_edu_2@example.com",
    "phone": "0123456789",
    "education_level": "Đại học"
}
print("Request Teacher:")
post(url2, data2)
