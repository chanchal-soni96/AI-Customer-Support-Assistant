from app.utils.token import (
    create_access_token,
    decode_access_token,
)

token = create_access_token({
    "sub": "test-user-123"
})

print("JWT generated successfully!")

decoded = decode_access_token(token)

print("Decoded token:", decoded)

assert decoded["sub"] == "test-user-123"

print("JWT verification successful!")