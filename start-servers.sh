#!/bin/bash
echo "Starting Asentyx Marketing Solution..."

echo "Starting Backend Server..."
gnome-terminal -- bash -c "cd backend && npm run start:dev; read -p 'Press Enter to exit'"

echo "Starting Frontend Server..."
gnome-terminal -- bash -c "cd frontend && npm start; read -p 'Press Enter to exit'"

echo "Servers are starting. Please wait..."
echo "Backend: http://localhost:3000"
echo "Frontend: http://localhost:4200"