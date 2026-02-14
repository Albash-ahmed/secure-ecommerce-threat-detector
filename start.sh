#!/bin/bash

# Secure E-Commerce Platform Startup Script
# This script starts both the backend and frontend servers

echo "=================================="
echo "SecureShop Platform Starting..."
echo "=================================="

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo -e "${BLUE}Checking prerequisites...${NC}"

if ! command_exists python3; then
    echo -e "${RED}Error: Python 3 is not installed${NC}"
    exit 1
fi

if ! command_exists node; then
    echo -e "${RED}Error: Node.js is not installed${NC}"
    exit 1
fi

if ! command_exists npm; then
    echo -e "${RED}Error: npm is not installed${NC}"
    exit 1
fi

echo -e "${GREEN}✓ All prerequisites met${NC}"

# Get the script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Start Backend
echo ""
echo -e "${BLUE}Starting Backend Server...${NC}"
cd "$SCRIPT_DIR/backend"

# Install Python dependencies if needed
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

source venv/bin/activate
pip install -q -r requirements.txt

# Start Flask in background
python app.py &
BACKEND_PID=$!
echo -e "${GREEN}✓ Backend started on http://localhost:5000 (PID: $BACKEND_PID)${NC}"

# Start Frontend
echo ""
echo -e "${BLUE}Starting Frontend Server...${NC}"
cd "$SCRIPT_DIR/frontend"

# Install npm dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "Installing npm dependencies (this may take a few minutes)..."
    npm install --silent
fi

# Start React in background
npm start &
FRONTEND_PID=$!
echo -e "${GREEN}✓ Frontend will start on http://localhost:3000 (PID: $FRONTEND_PID)${NC}"

# Create a cleanup function
cleanup() {
    echo ""
    echo -e "${BLUE}Shutting down servers...${NC}"
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo -e "${GREEN}✓ Servers stopped${NC}"
    exit 0
}

# Set up trap to catch Ctrl+C
trap cleanup INT TERM

echo ""
echo "=================================="
echo -e "${GREEN}Platform is starting up!${NC}"
echo "=================================="
echo ""
echo "Backend:  http://localhost:5000"
echo "Frontend: http://localhost:3000"
echo ""
echo "Default Credentials:"
echo "  Admin:    admin / Admin@123"
echo "  Customer: user / User@456"
echo ""
echo -e "${BLUE}Press Ctrl+C to stop all servers${NC}"
echo ""

# Wait for both processes
wait
