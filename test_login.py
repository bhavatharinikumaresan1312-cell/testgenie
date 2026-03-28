import sys, traceback
sys.path.insert(0, '.')

try:
    print("1. importing security...")
    from backend.auth.security import verify_password, create_access_token
    print("   OK")

    print("2. importing database...")
    from backend.auth.database import SessionLocal, Base, engine
    print("   OK")

    print("3. importing models...")
    from backend.auth.models import User
    print("   OK")

    print("4. importing schemas...")
    from backend.auth.schemas import UserResponse, TokenResponse
    print("   OK")

    print("5. creating tables...")
    Base.metadata.create_all(bind=engine)
    print("   OK")

    print("6. querying user...")
    db = SessionLocal()
    user = db.query(User).filter(User.email == 'admin@testgen.com').first()
    print(f"   user found: {user is not None}")
    if user:
        print(f"   email: {user.email}")
        print(f"   has password: {bool(user.password)}")

    print("7. verifying password...")
    ok = verify_password('admin123', user.password)
    print(f"   password valid: {ok}")

    print("8. creating token...")
    token = create_access_token(user.id)
    print(f"   token: {token[:30]}...")

    print("9. building response...")
    ur = UserResponse.from_orm(user)
    tr = TokenResponse(access_token=token, user=ur)
    print(f"   response OK: {tr.user.email}")

    db.close()
    print("\nALL STEPS PASSED - login should work")

except Exception:
    traceback.print_exc()
