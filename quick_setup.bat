@echo off
echo ========================================
echo AutoHub Backend - Quick Setup
echo ========================================
echo.

echo Step 1: Creating superuser...
python manage.py createsuperuser

echo.
echo Step 2: Creating test data...
python create_test_data.py

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Starting Django server...
echo Access GraphQL at: http://localhost:8000/graphql/
echo Access Admin at: http://localhost:8000/admin/
echo.
python manage.py runserver
