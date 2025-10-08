const swaggerJSDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const logger = require('../utils/logger');

// Swagger definition
const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Countries API - Node.js Express',
    version: '1.0.0',
    description: 'A REST API to fetch country information from REST Countries API',
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT'
    },
    contact: {
      name: 'API Support',
      email: 'support@example.com'
    }
  },
  servers: [
    {
      url: process.env.NODE_ENV === 'production' 
        ? 'https://your-domain.com' 
        : `http://localhost:${process.env.PORT || 3000}`,
      description: process.env.NODE_ENV === 'production' ? 'Production server' : 'Development server'
    }
  ],
  tags: [
    {
      name: 'Countries',
      description: 'Country information endpoints'
    },
    {
      name: 'Health',
      description: 'Health check endpoints'
    }
  ],
  components: {
    schemas: {
      Country: {
        type: 'object',
        properties: {
          name: {
            type: 'object',
            properties: {
              common: {
                type: 'string',
                example: 'Germany'
              },
              official: {
                type: 'string',
                example: 'Federal Republic of Germany'
              }
            }
          },
          cca2: {
            type: 'string',
            example: 'DE',
            description: 'ISO 3166-1 alpha-2 code'
          },
          cca3: {
            type: 'string',
            example: 'DEU',
            description: 'ISO 3166-1 alpha-3 code'
          },
          capital: {
            type: 'array',
            items: {
              type: 'string'
            },
            example: ['Berlin']
          },
          region: {
            type: 'string',
            example: 'Europe'
          },
          subregion: {
            type: 'string',
            example: 'Western Europe'
          },
          population: {
            type: 'number',
            example: 83240525
          },
          currencies: {
            type: 'object',
            additionalProperties: {
              type: 'object',
              properties: {
                name: {
                  type: 'string',
                  example: 'Euro'
                },
                symbol: {
                  type: 'string',
                  example: '€'
                }
              }
            }
          },
          flags: {
            type: 'object',
            properties: {
              png: {
                type: 'string',
                format: 'uri',
                example: 'https://flagcdn.com/w320/de.png'
              },
              svg: {
                type: 'string',
                format: 'uri',
                example: 'https://flagcdn.com/de.svg'
              }
            }
          }
        }
      },
      Error: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: false
          },
          error: {
            type: 'string',
            example: 'Error message'
          },
          message: {
            type: 'string',
            example: 'Detailed error description'
          },
          timestamp: {
            type: 'string',
            format: 'date-time'
          },
          path: {
            type: 'string',
            example: '/api/v1/countries'
          }
        }
      },
      SuccessResponse: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: true
          },
          count: {
            type: 'number',
            example: 250
          },
          data: {
            type: 'array',
            items: {
              $ref: '#/components/schemas/Country'
            }
          },
          timestamp: {
            type: 'string',
            format: 'date-time'
          }
        }
      }
    },
    responses: {
      NotFound: {
        description: 'Resource not found',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/Error'
            }
          }
        }
      },
      BadGateway: {
        description: 'External API error',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/Error'
            }
          }
        }
      },
      ServiceUnavailable: {
        description: 'Service unavailable',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/Error'
            }
          }
        }
      }
    }
  }
};

// Options for the swagger docs
const options = {
  definition: swaggerDefinition,
  apis: ['./src/routes/*.js'], // Path to the API files
};

// Initialize swagger-jsdoc
const swaggerSpec = swaggerJSDoc(options);

/**
 * Setup Swagger documentation
 * @param {Express} app - Express application instance
 */
const setupSwagger = (app) => {
  try {
    logger.info('Setting up Swagger documentation');
    
    // Custom CSS for better styling
    const customCss = `
      .swagger-ui .topbar { display: none; }
      .swagger-ui .info .title { color: #3b82f6; }
      .swagger-ui .scheme-container { background: #f8fafc; padding: 15px; border-radius: 5px; }
    `;

    // Swagger UI options
    const swaggerUiOptions = {
      customCss,
      customSiteTitle: 'Countries API Documentation',
      customfavIcon: '/favicon.ico',
      swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        docExpansion: 'none',
        filter: true,
        showExtensions: true,
        tryItOutEnabled: true
      }
    };

    // Serve swagger docs
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions));
    
    // Serve swagger.json
    app.get('/swagger.json', (req, res) => {
      res.setHeader('Content-Type', 'application/json');
      res.send(swaggerSpec);
    });
    
    logger.info('Swagger documentation setup completed');
    logger.info('📚 Swagger UI available at: /api-docs');
    logger.info('📋 Swagger JSON available at: /swagger.json');
    
  } catch (error) {
    logger.error('Failed to setup Swagger documentation:', error.message);
    logger.errorWithStack('Swagger setup error details:', error);
  }
};

module.exports = setupSwagger;
