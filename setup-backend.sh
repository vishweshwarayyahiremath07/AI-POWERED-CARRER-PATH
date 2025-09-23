#!/bin/bash

echo "========================================"
echo "Guide Me Careers - Backend Setup"
echo "========================================"
echo

echo "[1/4] Installing backend dependencies..."
cd backend
npm install
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install backend dependencies"
    exit 1
fi

echo
echo "[2/4] Creating environment file..."
if [ ! -f .env ]; then
    cp env.example .env
    echo "Created .env file from template"
else
    echo ".env file already exists"
fi

echo
echo "[3/4] Initializing database..."
npm run init-db
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to initialize database"
    echo "Make sure XAMPP MySQL is running"
    exit 1
fi

echo
echo "[4/4] Starting backend server..."
echo "Backend server will start on http://localhost:3001"
echo "Press Ctrl+C to stop the server"
echo
npm run dev
