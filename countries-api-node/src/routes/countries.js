const express = require('express');
const axios = require('axios');
const logger = require('../utils/logger');

const router = express.Router();

// Configure axios instance for REST Countries API
const restCountriesAPI = axios.create({
  baseURL: process.env.REST_COUNTRIES_BASE_URL || 'https://restcountries.com/v3.1',
  timeout: parseInt(process.env.REST_COUNTRIES_TIMEOUT) || 10000,
  headers: {
    'Accept': 'application/json',
    'User-Agent': 'Countries-API-Node/1.0.0'
  }
});

/**
 * @swagger
 * /api/v1/countries:
 *   get:
 *     summary: Get all countries
 *     description: Retrieve information about all countries from REST Countries API
 *     tags: [Countries]
 *     responses:
 *       200:
 *         description: List of all countries
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Country'
 *       502:
 *         description: External API error
 *       503:
 *         description: Service unavailable
 */
router.get('/', async (req, res, next) => {
  try {
    logger.info('Fetching all countries from REST Countries API');
    
    const response = await restCountriesAPI.get('/all?fields=name,capital,population,region,subregion,currencies,flags,cca2,cca3');
    
    logger.info(`Successfully fetched ${response.data.length} countries`);
    
    res.json({
      success: true,
      count: response.data.length,
      data: response.data,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error('Error fetching all countries:', error.message);
    next(error);
  }
});

/**
 * @swagger
 * /api/v1/countries/name/{name}:
 *   get:
 *     summary: Get countries by name
 *     description: Search for countries by their name (supports partial matching)
 *     tags: [Countries]
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         description: Country name to search for
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Countries matching the search term
 *       404:
 *         description: No countries found
 *       502:
 *         description: External API error
 */
router.get('/name/:name', async (req, res, next) => {
  try {
    const { name } = req.params;
    logger.info(`Searching for countries with name: ${name}`);
    
    const response = await restCountriesAPI.get(`/name/${encodeURIComponent(name)}?fields=name,capital,population,region,subregion,currencies,flags,cca2,cca3`);
    
    logger.info(`Found ${response.data.length} countries matching: ${name}`);
    
    res.json({
      success: true,
      count: response.data.length,
      data: response.data,
      searchTerm: name,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    if (error.response && error.response.status === 404) {
      logger.warn(`No countries found for name: ${req.params.name}`);
      return res.status(404).json({
        success: false,
        message: `No countries found with name: ${req.params.name}`,
        searchTerm: req.params.name,
        timestamp: new Date().toISOString()
      });
    }
    logger.error(`Error searching for countries by name ${req.params.name}:`, error.message);
    next(error);
  }
});

/**
 * @swagger
 * /api/v1/countries/region/{region}:
 *   get:
 *     summary: Get countries by region
 *     description: Get all countries within a specific region
 *     tags: [Countries]
 *     parameters:
 *       - in: path
 *         name: region
 *         required: true
 *         description: Region name (Africa, Americas, Asia, Europe, Oceania)
 *         schema:
 *           type: string
 *           enum: [Africa, Americas, Asia, Europe, Oceania]
 *     responses:
 *       200:
 *         description: Countries in the specified region
 *       404:
 *         description: No countries found for the region
 *       502:
 *         description: External API error
 */
router.get('/region/:region', async (req, res, next) => {
  try {
    const { region } = req.params;
    logger.info(`Fetching countries in region: ${region}`);
    
    const response = await restCountriesAPI.get(`/region/${encodeURIComponent(region)}?fields=name,capital,population,region,subregion,currencies,flags,cca2,cca3`);
    
    logger.info(`Found ${response.data.length} countries in region: ${region}`);
    
    res.json({
      success: true,
      count: response.data.length,
      data: response.data,
      region: region,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    if (error.response && error.response.status === 404) {
      logger.warn(`No countries found for region: ${req.params.region}`);
      return res.status(404).json({
        success: false,
        message: `No countries found in region: ${req.params.region}`,
        region: req.params.region,
        availableRegions: ['Africa', 'Americas', 'Asia', 'Europe', 'Oceania'],
        timestamp: new Date().toISOString()
      });
    }
    logger.error(`Error fetching countries by region ${req.params.region}:`, error.message);
    next(error);
  }
});

/**
 * @swagger
 * /api/v1/countries/regions:
 *   get:
 *     summary: Get available regions
 *     description: Get list of all available regions for filtering
 *     tags: [Countries]
 *     responses:
 *       200:
 *         description: List of available regions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: string
 */
router.get('/regions', async (req, res, next) => {
  try {
    logger.info('Fetching available regions');
    
    // Get all countries and extract unique regions
    const response = await restCountriesAPI.get('/all?fields=region');
    const regions = [...new Set(response.data.map(country => country.region).filter(region => region))];
    
    logger.info(`Found ${regions.length} unique regions`);
    
    res.json({
      success: true,
      count: regions.length,
      data: regions.sort(),
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error('Error fetching regions:', error.message);
    next(error);
  }
});

/**
 * @swagger
 * /api/v1/countries/code/{code}:
 *   get:
 *     summary: Get country by country code
 *     description: Get country information by ISO 3166-1 alpha-2 or alpha-3 code
 *     tags: [Countries]
 *     parameters:
 *       - in: path
 *         name: code
 *         required: true
 *         description: Country code (ISO 3166-1 alpha-2 or alpha-3)
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Country information
 *       404:
 *         description: Country not found
 *       502:
 *         description: External API error
 */
router.get('/code/:code', async (req, res, next) => {
  try {
    const { code } = req.params;
    logger.info(`Fetching country by code: ${code}`);
    
    const response = await restCountriesAPI.get(`/alpha/${encodeURIComponent(code)}?fields=name,capital,population,region,subregion,currencies,flags,cca2,cca3`);
    
    logger.info(`Found country with code: ${code}`);
    
    res.json({
      success: true,
      data: response.data,
      searchCode: code,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    if (error.response && error.response.status === 404) {
      logger.warn(`No country found for code: ${req.params.code}`);
      return res.status(404).json({
        success: false,
        message: `No country found with code: ${req.params.code}`,
        searchCode: req.params.code,
        timestamp: new Date().toISOString()
      });
    }
    logger.error(`Error fetching country by code ${req.params.code}:`, error.message);
    next(error);
  }
});

module.exports = router;
