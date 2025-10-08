# Countries API - Node.js Express

A Node.js Express REST API that fetches country information from the [REST Countries API](https://restcountries.com/). This application provides a clean interface to access country data with additional features like health checks, comprehensive logging, error handling, and Swagger documentation.

## 🌟 Features

- **Complete Country Data**: Fetch information about all countries including names, capitals, regions, populations, currencies, and flags
- **Multiple Search Options**: Search by country name, region, or country code
- **Health Monitoring**: Built-in health checks and readiness probes
- **API Documentation**: Interactive Swagger UI documentation
- **Docker Support**: Containerized application with multi-stage builds
- **Structured Logging**: Comprehensive logging with line numbers and context
- **Error Handling**: Robust error handling with proper HTTP status codes
- **Security**: Helmet.js security headers and CORS configuration
- **Production Ready**: Environment-based configuration and graceful shutdown

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm 8+
- Docker (optional)

### Local Development

1. **Clone and navigate to the project**
   ```bash
   cd countries-api-node
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Access the API**
   - API Base: http://localhost:3000
   - Documentation: http://localhost:3000/api-docs
   - Health Check: http://localhost:3000/health

### Docker Deployment

1. **Build the Docker image**
   ```bash
   npm run docker:build
   ```

2. **Run the container**
   ```bash
   npm run docker:run
   ```

3. **Alternative Docker commands**
   ```bash
   # Build image
   docker build -t countries-api-node .
   
   # Run container
   docker run -d -p 3000:3000 --name countries-api countries-api-node
   
   # View logs
   docker logs countries-api
   
   # Stop container
   docker stop countries-api
   ```

## 📚 API Documentation

### Base URL
- Development: `http://localhost:3000`
- Production: `https://your-domain.com`

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API information and available endpoints |
| GET | `/api/v1/countries` | Get all countries |
| GET | `/api/v1/countries/name/{name}` | Search countries by name |
| GET | `/api/v1/countries/region/{region}` | Get countries by region |
| GET | `/api/v1/countries/code/{code}` | Get country by ISO code |
| GET | `/api/v1/countries/regions` | Get available regions |
| GET | `/health` | Health check endpoint |
| GET | `/health/ready` | Readiness check endpoint |
| GET | `/api-docs` | Interactive API documentation |

### Available Regions
- Africa
- Americas  
- Asia
- Europe
- Oceania

### Example Requests

```bash
# Get all countries
curl http://localhost:3000/api/v1/countries

# Search by name
curl http://localhost:3000/api/v1/countries/name/germany

# Get countries by region
curl http://localhost:3000/api/v1/countries/region/europe

# Get country by code
curl http://localhost:3000/api/v1/countries/code/de

# Get available regions
curl http://localhost:3000/api/v1/countries/regions

# Health check
curl http://localhost:3000/health
```

### Response Format

#### Success Response
```json
{
  "success": true,
  "count": 250,
  "data": [
    {
      "name": {
        "common": "Germany",
        "official": "Federal Republic of Germany"
      },
      "cca2": "DE",
      "cca3": "DEU",
      "capital": ["Berlin"],
      "region": "Europe",
      "subregion": "Western Europe",
      "population": 83240525,
      "currencies": {
        "EUR": {
          "name": "Euro",
          "symbol": "€"
        }
      },
      "flags": {
        "png": "https://flagcdn.com/w320/de.png",
        "svg": "https://flagcdn.com/de.svg"
      }
    }
  ],
  "timestamp": "2025-01-27T12:00:00.000Z"
}
```

#### Error Response
```json
{
  "success": false,
  "error": "Resource not found",
  "message": "No countries found with name: xyz",
  "timestamp": "2025-01-27T12:00:00.000Z",
  "path": "/api/v1/countries/name/xyz"
}
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
# Environment Configuration
NODE_ENV=development
PORT=3000

# REST Countries API Configuration
REST_COUNTRIES_BASE_URL=https://restcountries.com/v3.1
REST_COUNTRIES_TIMEOUT=10000

# API Configuration
API_PREFIX=/api/v1

# Logging
LOG_LEVEL=info

# CORS Configuration
CORS_ORIGIN=*
```

### Production Environment

For production deployment, set these environment variables:

```env
NODE_ENV=production
PORT=3000
LOG_LEVEL=warn
CORS_ORIGIN=https://your-domain.com
```

## 🏗️ Project Structure

```
countries-api-node/
├── src/
│   ├── config/
│   │   └── swagger.js          # Swagger documentation setup
│   ├── middleware/
│   │   └── errorHandler.js     # Global error handling
│   ├── routes/
│   │   ├── countries.js        # Country endpoints
│   │   └── health.js           # Health check endpoints
│   ├── utils/
│   │   └── logger.js           # Logging utility
│   ├── app.js                  # Express application setup
│   └── server.js               # Server startup and configuration
├── .env                        # Environment variables (development)
├── .env.production            # Environment variables (production)
├── .dockerignore              # Docker ignore file
├── Dockerfile                 # Docker container definition
├── package.json               # Project dependencies and scripts
└── README.md                  # Project documentation
```

## 🐳 Docker Details

### Dockerfile Features
- **Multi-stage build**: Optimized for production
- **Security**: Non-root user, minimal attack surface
- **Health checks**: Built-in container health monitoring
- **Alpine Linux**: Small, secure base image
- **Production optimized**: Only production dependencies

### Docker Commands

```bash
# Build image
docker build -t countries-api-node .

# Run container
docker run -d \
  --name countries-api \
  -p 3000:3000 \
  -e NODE_ENV=production \
  countries-api-node

# View container logs
docker logs -f countries-api

# Execute shell in container
docker exec -it countries-api sh

# Stop and remove container
docker stop countries-api && docker rm countries-api
```

## 🔍 Monitoring and Health Checks

### Health Endpoints

- **`/health`**: Comprehensive health check including external API status
- **`/health/ready`**: Readiness probe for container orchestration

### Health Check Response
```json
{
  "status": "healthy",
  "timestamp": "2025-01-27T12:00:00.000Z",
  "uptime": 3600,
  "version": "1.0.0",
  "environment": "production",
  "dependencies": {
    "restCountriesAPI": "healthy"
  },
  "memory": {
    "used": "45 MB",
    "total": "67 MB",
    "external": "2 MB"
  }
}
```

## 📊 Logging

The application uses structured logging with different levels:

- **Error**: Error conditions with full stack traces
- **Warn**: Warning conditions and non-critical issues  
- **Info**: General operational messages
- **Debug**: Detailed debugging information (development only)

### Log Format
```
2025-01-27T12:00:00.000Z - INFO - [server.js:15] - 🚀 Countries API server is running on port 3000
```

### Log Configuration
```javascript
// Set log level via environment variable
LOG_LEVEL=debug  // error, warn, info, debug
```

## 🛡️ Security Features

- **Helmet.js**: Security headers (CSP, HSTS, etc.)
- **CORS**: Configurable cross-origin resource sharing
- **Input validation**: Parameter validation and sanitization
- **Error handling**: No sensitive information in error responses
- **Non-root user**: Docker container runs as non-root user
- **Minimal dependencies**: Only essential packages included

## 🚀 Production Deployment

### Environment Setup
1. Set `NODE_ENV=production`
2. Configure appropriate `CORS_ORIGIN`
3. Set `LOG_LEVEL=warn` or `error`
4. Use environment variables for configuration

### Docker Compose Example
```yaml
version: '3.8'
services:
  countries-api:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - PORT=3000
      - LOG_LEVEL=warn
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
```

### Kubernetes Deployment
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: countries-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: countries-api
  template:
    metadata:
      labels:
        app: countries-api
    spec:
      containers:
      - name: countries-api
        image: countries-api-node:latest
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: "production"
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health/ready
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
```

## 📈 Performance Considerations

- **Connection pooling**: HTTP client configured with proper timeouts
- **Caching**: Consider adding Redis for frequently requested data
- **Rate limiting**: Implement rate limiting for production use
- **Load balancing**: Use multiple instances behind a load balancer
- **Monitoring**: Add APM tools like New Relic or DataDog

## 🔧 Development

### Available Scripts
```bash
npm start          # Start production server
npm run dev        # Start development server with nodemon
npm test           # Run tests (Jest)
npm run docker:build  # Build Docker image
npm run docker:run     # Run Docker container
```

### Adding New Features

1. **Routes**: Add new endpoints in `/src/routes/`
2. **Middleware**: Add custom middleware in `/src/middleware/`
3. **Configuration**: Extend `/src/config/` for new integrations
4. **Documentation**: Update Swagger annotations in route files

### Testing

Create test files in a `tests/` directory:

```bash
# Install test dependencies
npm install --save-dev jest supertest

# Run tests
npm test
```

## 🌍 External API Dependency

This API depends on [REST Countries API](https://restcountries.com/):
- **Base URL**: https://restcountries.com/v3.1
- **Documentation**: https://restcountries.com/
- **Rate Limits**: Check external API documentation
- **Fields**: Selects specific fields to optimize response size

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For issues or questions:

1. Check the API documentation at `/api-docs`
2. Review application logs for error details
3. Verify external API availability at https://restcountries.com/
4. Check network connectivity and firewall settings
5. Open an issue in the repository

## 📚 Additional Resources

- [Node.js Documentation](https://nodejs.org/docs/)
- [Express.js Guide](https://expressjs.com/guide/)
- [REST Countries API](https://restcountries.com/)
- [Docker Documentation](https://docs.docker.com/)
- [Swagger/OpenAPI Specification](https://swagger.io/specification/)
