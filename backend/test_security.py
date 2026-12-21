from app.utils.security import hash_password, verify_password


password = "TestPassword@123"

# Generate password hash
hashed_password = hash_password(password)

print("Original password:", password)
print("Hashed password:", hashed_password)

# Verify correct password
is_valid = verify_password(password, hashed_password)

print("Correct password verification:", is_valid)

# Verify incorrect password
is_invalid = verify_password("WrongPassword@123", hashed_password)

print("Wrong password verification:", is_invalid)

assert is_valid is True
assert is_invalid is False

print("\nAll password security tests passed!")