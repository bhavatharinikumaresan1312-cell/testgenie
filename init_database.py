#!/usr/bin/env python3
"""
Database Initialization Script for TestGenie
Automatically creates database and tables if they don't exist.
"""

import os
import sys
from pathlib import Path

# Add backend to path
sys.path.insert(0, str(Path(__file__).parent / "backend"))

import mysql.connector
from mysql.connector import Error
from dotenv import load_dotenv

# Load environment variables
load_dotenv(Path(__file__).parent / "backend" / ".env", override=True)


def get_db_config():
    """Extract database configuration from environment."""
    return {
        'host': os.getenv('DB_HOST', 'localhost'),
        'port': int(os.getenv('DB_PORT', '3306')),
        'user': os.getenv('DB_USER'),
        'password': os.getenv('DB_PASSWORD'),
        'database': os.getenv('DB_NAME', 'testgen_ai'),
    }


def create_database():
    """Create database if it doesn't exist."""
    config = get_db_config()
    
    if not config['user'] or not config['password']:
        print("❌ Error: DB_USER and DB_PASSWORD must be set in backend/.env")
        sys.exit(1)
    
    db_name = config.pop('database')
    
    try:
        # Connect without database
        print(f"🔌 Connecting to MySQL at {config['host']}:{config['port']}...")
        conn = mysql.connector.connect(**config)
        cursor = conn.cursor()
        
        # Create database
        print(f"📦 Creating database '{db_name}' if it doesn't exist...")
        cursor.execute(
            f"CREATE DATABASE IF NOT EXISTS {db_name} "
            f"CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
        )
        print(f"✅ Database '{db_name}' is ready")
        
        cursor.close()
        conn.close()
        
        return True
        
    except Error as e:
        print(f"❌ MySQL Error: {e}")
        return False


def create_tables():
    """Create tables using SQLAlchemy."""
    try:
        print("📋 Creating tables using SQLAlchemy...")
        
        from backend.database.connection import Base, engine
        from backend.database import models as _  # Import to register models
        
        # Create all tables
        Base.metadata.create_all(bind=engine)
        
        print("✅ All tables created successfully")
        return True
        
    except Exception as e:
        print(f"❌ Error creating tables: {e}")
        return False


def verify_setup():
    """Verify database and tables exist."""
    try:
        from backend.database.connection import engine
        from sqlalchemy import text
        
        with engine.connect() as conn:
            # Check tables
            result = conn.execute(text("SHOW TABLES"))
            tables = [row[0] for row in result]
            
            expected_tables = ['users', 'test_history', 'project_files', 'api_tests', 'user_activity']
            
            print("\n📊 Database Status:")
            print(f"   Database: {os.getenv('DB_NAME', 'testgen_ai')}")
            print(f"   Tables found: {len(tables)}")
            
            for table in expected_tables:
                status = "✅" if table in tables else "❌"
                print(f"   {status} {table}")
            
            if all(t in tables for t in expected_tables):
                print("\n🎉 Database setup complete!")
                return True
            else:
                print("\n⚠️  Some tables are missing")
                return False
                
    except Exception as e:
        print(f"❌ Verification failed: {e}")
        return False


def main():
    """Main initialization flow."""
    print("=" * 60)
    print("🚀 TestGenie Database Initialization")
    print("=" * 60)
    print()
    
    # Step 1: Create database
    if not create_database():
        print("\n❌ Failed to create database")
        sys.exit(1)
    
    print()
    
    # Step 2: Create tables
    if not create_tables():
        print("\n❌ Failed to create tables")
        sys.exit(1)
    
    print()
    
    # Step 3: Verify
    if not verify_setup():
        print("\n⚠️  Setup incomplete")
        sys.exit(1)
    
    print()
    print("=" * 60)
    print("✨ Database initialization successful!")
    print("=" * 60)
    print()
    print("Next steps:")
    print("  1. Start backend:  cd backend && uvicorn main:app --reload")
    print("  2. Start frontend: cd frontend && npm run dev")
    print("  3. Open browser:   http://localhost:5173")
    print()


if __name__ == "__main__":
    main()
