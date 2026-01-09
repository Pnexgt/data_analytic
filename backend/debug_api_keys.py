import requests
import json

def check_endpoint(url):
    try:
        print(f"Checking {url}...")
        response = requests.get(url)
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list) and len(data) > 0:
                print(f"First item keys: {list(data[0].keys())}")
                print(f"Sample item: {data[0]}")
            else:
                print(f"Data is empty or not a list: {data}")
        else:
            print(f"Error: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"Exception: {e}")

if __name__ == "__main__":
    base_url = "http://localhost:8000/api/stats"
    check_endpoint(f"{base_url}/by-purpose")
    check_endpoint(f"{base_url}/by-grade")
    check_endpoint(f"{base_url}/income-vs-risk")
