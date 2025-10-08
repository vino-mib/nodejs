const request = require('supertest');
const app = require('../src/app');

describe('Countries API', () => {
  describe('GET /', () => {
    it('should return API information', async () => {
      const res = await request(app)
        .get('/')
        .expect(200);
      
      expect(res.body.message).toBe('Countries API - Node.js Express');
      expect(res.body.version).toBe('1.0.0');
      expect(res.body.endpoints).toBeDefined();
    });
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const res = await request(app)
        .get('/health')
        .expect(200);
      
      expect(res.body.status).toBeDefined();
      expect(res.body.timestamp).toBeDefined();
      expect(res.body.uptime).toBeDefined();
    });
  });

  describe('GET /health/ready', () => {
    it('should return readiness status', async () => {
      const res = await request(app)
        .get('/health/ready')
        .expect(200);
      
      expect(res.body.status).toBe('ready');
      expect(res.body.timestamp).toBeDefined();
    });
  });

  describe('GET /api/v1/countries/regions', () => {
    it('should return available regions', async () => {
      const res = await request(app)
        .get('/api/v1/countries/regions')
        .expect(200);
      
      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/v1/countries', () => {
    it('should return all countries', async () => {
      const res = await request(app)
        .get('/api/v1/countries')
        .expect(200);
      
      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.count).toBeGreaterThan(0);
    }, 15000); // Increased timeout for external API call
  });

  describe('GET /api/v1/countries/name/:name', () => {
    it('should return countries matching the name', async () => {
      const res = await request(app)
        .get('/api/v1/countries/name/germany')
        .expect(200);
      
      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.searchTerm).toBe('germany');
    }, 10000);

    it('should return 404 for non-existent country', async () => {
      const res = await request(app)
        .get('/api/v1/countries/name/nonexistentcountry')
        .expect(404);
      
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('No countries found');
    }, 10000);
  });

  describe('GET /api/v1/countries/region/:region', () => {
    it('should return countries in the specified region', async () => {
      const res = await request(app)
        .get('/api/v1/countries/region/europe')
        .expect(200);
      
      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.region).toBe('europe');
    }, 10000);

    it('should return 404 for invalid region', async () => {
      const res = await request(app)
        .get('/api/v1/countries/region/invalidregion')
        .expect(404);
      
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('No countries found');
    }, 10000);
  });

  describe('GET /api/v1/countries/code/:code', () => {
    it('should return country by code', async () => {
      const res = await request(app)
        .get('/api/v1/countries/code/de')
        .expect(200);
      
      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeDefined();
      expect(res.body.searchCode).toBe('de');
    }, 10000);

    it('should return 404 for invalid country code', async () => {
      const res = await request(app)
        .get('/api/v1/countries/code/xyz')
        .expect(404);
      
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('No country found');
    }, 10000);
  });

  describe('GET /api-docs', () => {
    it('should serve swagger documentation', async () => {
      const res = await request(app)
        .get('/api-docs/')
        .expect(200);
      
      expect(res.text).toContain('swagger-ui');
    });
  });

  describe('GET /swagger.json', () => {
    it('should return swagger specification', async () => {
      const res = await request(app)
        .get('/swagger.json')
        .expect(200);
      
      expect(res.body.openapi).toBe('3.0.0');
      expect(res.body.info.title).toBe('Countries API - Node.js Express');
    });
  });

  describe('404 handling', () => {
    it('should return 404 for non-existent routes', async () => {
      const res = await request(app)
        .get('/non-existent-route')
        .expect(404);
      
      expect(res.body.error).toBe('Route not found');
      expect(res.body.availableEndpoints).toBeDefined();
    });
  });
});
