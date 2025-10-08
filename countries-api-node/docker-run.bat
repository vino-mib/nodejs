@echo off
REM Countries API - Node.js Express - Docker Runner Script (Windows)
REM This script helps you build and run the Countries API using Docker

echo 🚀 Countries API - Node.js Express Docker Runner
echo ================================================

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not running. Please start Docker Desktop first.
    echo    Start Docker Desktop from the Start menu
    pause
    exit /b 1
)

echo ✅ Docker is running

REM Build the Docker image
echo 🏗️  Building Docker image...
docker build -t countries-api-node .

if %errorlevel% neq 0 (
    echo ❌ Failed to build Docker image
    pause
    exit /b 1
)

echo ✅ Docker image built successfully

REM Stop any existing container
echo 🛑 Stopping any existing containers...
docker stop countries-api-container >nul 2>&1
docker rm countries-api-container >nul 2>&1

REM Run the container
echo 🚀 Starting Docker container...
docker run -d -p 3000:3000 --name countries-api-container countries-api-node

if %errorlevel% neq 0 (
    echo ❌ Failed to start container
    pause
    exit /b 1
)

echo ✅ Container started successfully!
echo.
echo 🌐 API Endpoints:
echo    📍 Root:          http://localhost:3000
echo    🏥 Health:        http://localhost:3000/health
echo    🌍 Countries:     http://localhost:3000/api/v1/countries
echo    🔍 Search:        http://localhost:3000/api/v1/countries/name/{name}
echo    🗺️  By Region:     http://localhost:3000/api/v1/countries/region/{region}
echo    📋 Regions:       http://localhost:3000/api/v1/countries/regions
echo    📚 Swagger Docs:  http://localhost:3000/api-docs
echo.
echo 🐳 Docker Commands:
echo    📊 View logs:     docker logs countries-api-container
echo    🛑 Stop:          docker stop countries-api-container
echo    🗑️  Remove:        docker rm countries-api-container
echo.
echo ⏰ Waiting 5 seconds for the API to start...
timeout /t 5 /nobreak >nul

echo 🧪 Testing the API...
curl -s http://localhost:3000/health
echo.
echo 🎉 Countries API is ready!
pause
