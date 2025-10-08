const express = require('express');
const axios = require('axios');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check endpoint
 *     description: Check the health status of the API and external dependencies
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "healthy"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 uptime:
 *                   type: number
 *                   description: Process uptime in seconds
 *                 dependencies:
 *                   type: object
 *                   properties:
 *                     restCountriesAPI:
 *                       type: string
 *                       example: "healthy"
 *       503:
 *         description: Service is unhealthy
 */
router.get('/', async (req, res) => {
  try {
    logger.info('Health check endpoint accessed');
    
    const healthStatus = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      dependencies: {}
    };

    // Check external API health
    try {
      const restCountriesURL = process.env.REST_COUNTRIES_BASE_URL || 'https://restcountries.com/v3.1';
      await axios.get(`${restCountriesURL}/all?fields=name`, { 
        timeout: 5000,
        maxRedirects: 3
      });
      healthStatus.dependencies.restCountriesAPI = 'healthy';
    } catch (error) {
      logger.warn('REST Countries API health check failed:', error.message);
      healthStatus.dependencies.restCountriesAPI = 'unhealthy';
      healthStatus.status = 'degraded';
    }

    // Memory usage
    const memoryUsage = process.memoryUsage();
    healthStatus.memory = {
      used: Math.round(memoryUsage.heapUsed / 1024 / 1024) + ' MB',
      total: Math.round(memoryUsage.heapTotal / 1024 / 1024) + ' MB',
      external: Math.round(memoryUsage.external / 1024 / 1024) + ' MB'
    };

    const statusCode = healthStatus.status === 'healthy' ? 200 : 503;
    
    logger.info(`Health check completed with status: ${healthStatus.status}`);
    res.status(statusCode).json(healthStatus);
    
  } catch (error) {
    logger.error('Health check failed:', error.message);
    logger.errorWithStack('Health check error details:', error);
    
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: 'Health check failed',
      message: error.message
    });
  }
});

/**
 * @swagger
 * /health/ready:
 *   get:
 *     summary: Readiness check endpoint
 *     description: Check if the service is ready to accept requests
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is ready
 *       503:
 *         description: Service is not ready
 */
router.get('/ready', async (req, res) => {
  try {
    logger.info('Readiness check endpoint accessed');
    
    // Check if all required environment variables are present
    const requiredEnvVars = ['NODE_ENV'];
    const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);
    
    if (missingEnvVars.length > 0) {
      logger.warn('Missing required environment variables:', missingEnvVars);
      return res.status(503).json({
        status: 'not ready',
        message: 'Missing required environment variables',
        missingEnvVars,
        timestamp: new Date().toISOString()
      });
    }

    // Check external API connectivity
    try {
      const restCountriesURL = process.env.REST_COUNTRIES_BASE_URL || 'https://restcountries.com/v3.1';
      await axios.get(`${restCountriesURL}/all?fields=name`, { 
        timeout: 5000,
        maxRedirects: 3
      });
    } catch (error) {
      logger.warn('External API not reachable during readiness check:', error.message);
      return res.status(503).json({
        status: 'not ready',
        message: 'External API not reachable',
        timestamp: new Date().toISOString()
      });
    }

    logger.info('Readiness check completed successfully');
    res.json({
      status: 'ready',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
    
  } catch (error) {
    logger.error('Readiness check failed:', error.message);
    logger.errorWithStack('Readiness check error details:', error);
    
    res.status(503).json({
      status: 'not ready',
      timestamp: new Date().toISOString(),
      error: 'Readiness check failed',
      message: error.message
    });
  }
});

module.exports = router;
