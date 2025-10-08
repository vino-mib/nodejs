#!/bin/bash

# Countries API - Node.js Express - Docker Runner Script
# This script helps you build and run the Countries API using Docker

echo "🚀 Countries API - Node.js Express Docker Runner"
echo "================================================"

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker Desktop first."
    echo "   On Windows: Start Docker Desktop from the Start menu"
    echo "   On macOS: Start Docker Desktop from Applications"
    echo "   On Linux: Run 'sudo systemctl start docker'"
    exit 1
fi

echo "✅ Docker is running"

# Build the Docker image
echo "🏗️  Building Docker image..."
docker build -t countries-api-node .

if [ $? -eq 0 ]; then
    echo "✅ Docker image built successfully"
else
    echo "❌ Failed to build Docker image"
    exit 1
fi

# Stop any existing container
echo "🛑 Stopping any existing containers..."
docker stop countries-api-container 2>/dev/null || true
docker rm countries-api-container 2>/dev/null || true

# Run the container
echo "🚀 Starting Docker container..."
docker run -d -p 3000:3000 --name countries-api-container countries-api-node

if [ $? -eq 0 ]; then
    echo "✅ Container started successfully!"
    echo ""
    echo "🌐 API Endpoints:"
    echo "   📍 Root:          http://localhost:3000"
    echo "   🏥 Health:        http://localhost:3000/health"
    echo "   🌍 Countries:     http://localhost:3000/api/v1/countries"
    echo "   🔍 Search:        http://localhost:3000/api/v1/countries/name/{name}"
    echo "   🗺️  By Region:     http://localhost:3000/api/v1/countries/region/{region}"
    echo "   📋 Regions:       http://localhost:3000/api/v1/countries/regions"
    echo "   📚 Swagger Docs:  http://localhost:3000/api-docs"
    echo ""
    echo "🐳 Docker Commands:"
    echo "   📊 View logs:     docker logs countries-api-container"
    echo "   🛑 Stop:          docker stop countries-api-container"
    echo "   🗑️  Remove:        docker rm countries-api-container"
    echo ""
    echo "⏰ Waiting 5 seconds for the API to start..."
    sleep 5
    
    echo "🧪 Testing the API..."
    curl -s http://localhost:3000/health | head -2
    echo ""
    echo "🎉 Countries API is ready!"
else
    echo "❌ Failed to start container"
    exit 1
fi
