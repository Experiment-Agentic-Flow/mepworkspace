/**
 * Swagger/OpenAPI Specification Fetcher
 *
 * Fetches and parses Swagger/OpenAPI specifications from backend services
 */

const https = require('https');
const http = require('http');

/**
 * Common Swagger/OpenAPI endpoint patterns to try
 * Ordered by likelihood (ASP.NET Core default first)
 */
const SWAGGER_PATTERNS = [
  '/swagger/v1/swagger.json',  // ASP.NET Core default - MOST COMMON for HCUI services
  '/swagger/v2/swagger.json',  // Alternative version
  '/swagger/swagger.json',     // Alternative path
  '/swagger.json',             // Minimal path
  '/openapi.json',             // OpenAPI 3.x convention
  '/api-docs',                 // Some frameworks
  '/swagger/index.html',       // Swagger UI page (fallback)
];

/**
 * Fetch Swagger specification from a URL
 * @param {string} baseUrl - Base URL of the service
 * @param {Object} options - Fetch options
 * @param {string} options.authToken - Bearer token for authentication
 * @param {number} options.timeout - Request timeout in milliseconds
 * @param {string[]} options.customPatterns - Custom Swagger endpoint patterns to try
 * @returns {Promise<Object>} Swagger specification and metadata
 */
async function fetchSwaggerSpec(baseUrl, options = {}) {
  const {
    authToken = process.env.BACKEND_SERVICE_AUTH_TOKEN,
    timeout = parseInt(process.env.SWAGGER_REQUEST_TIMEOUT || '5000'),
    customPatterns = [],
  } = options;

  // Combine custom patterns with defaults
  const patterns = [...customPatterns, ...SWAGGER_PATTERNS];

  // Try each pattern until one works
  for (const pattern of patterns) {
    const url = normalizeUrl(baseUrl) + pattern;

    try {
      const spec = await fetchJson(url, { authToken, timeout });

      // Validate it's a valid Swagger/OpenAPI spec
      if (isValidSwaggerSpec(spec)) {
        return {
          success: true,
          baseUrl,
          swaggerUrl: url,
          swaggerPath: pattern,
          spec: spec,
          endpoints: extractEndpoints(spec, baseUrl),
          schemas: extractSchemas(spec),
          version: spec.openapi || spec.swagger || 'unknown',
          info: spec.info || {},
        };
      }
    } catch (error) {
      // Continue to next pattern on error
      continue;
    }
  }

  // No Swagger spec found
  return {
    success: false,
    baseUrl,
    error: 'No Swagger/OpenAPI specification found',
    triedPatterns: patterns,
  };
}

/**
 * Normalize URL by removing trailing slashes
 * @param {string} url - URL to normalize
 * @returns {string} Normalized URL
 */
function normalizeUrl(url) {
  return url.replace(/\/+$/, '');
}

/**
 * Fetch JSON from URL with timeout and authentication
 * @param {string} url - URL to fetch
 * @param {Object} options - Fetch options
 * @returns {Promise<Object>} Parsed JSON response
 */
function fetchJson(url, options = {}) {
  return new Promise((resolve, reject) => {
    const { authToken, timeout = 5000 } = options;
    const urlObj = new URL(url);
    const protocol = urlObj.protocol === 'https:' ? https : http;

    const reqOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'MEP-Workspace-Service-Discovery/1.0',
      },
    };

    // Add authentication if provided
    if (authToken) {
      reqOptions.headers['Authorization'] = authToken.startsWith('Bearer ')
        ? authToken
        : `Bearer ${authToken}`;
    }

    const req = protocol.request(reqOptions, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            resolve(JSON.parse(data));
          } catch (error) {
            reject(new Error(`Invalid JSON response from ${url}`));
          }
        } else if (res.statusCode === 404) {
          reject(new Error('Not found'));
        } else if (res.statusCode === 401 || res.statusCode === 403) {
          reject(new Error('Authentication required'));
        } else {
          reject(new Error(`HTTP ${res.statusCode}: ${res.statusMessage}`));
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.setTimeout(timeout, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    req.end();
  });
}

/**
 * Validate if response is a valid Swagger/OpenAPI specification
 * @param {Object} spec - Specification object
 * @returns {boolean} True if valid
 */
function isValidSwaggerSpec(spec) {
  return spec &&
    (spec.swagger === '2.0' || spec.openapi?.startsWith('3.')) &&
    (spec.paths || spec.components);
}

/**
 * Extract endpoints from Swagger specification
 * @param {Object} spec - Swagger specification
 * @param {string} baseUrl - Base URL of the service
 * @returns {Array} Array of endpoint objects
 */
function extractEndpoints(spec, baseUrl) {
  const endpoints = [];
  const paths = spec.paths || {};

  for (const [path, pathItem] of Object.entries(paths)) {
    const methods = ['get', 'post', 'put', 'patch', 'delete', 'options', 'head'];

    for (const method of methods) {
      if (pathItem[method]) {
        const operation = pathItem[method];

        endpoints.push({
          path,
          method: method.toUpperCase(),
          operationId: operation.operationId,
          summary: operation.summary,
          description: operation.description,
          tags: operation.tags || [],
          parameters: extractParameters(operation.parameters || [], pathItem.parameters || []),
          requestBody: extractRequestBody(operation.requestBody),
          responses: extractResponses(operation.responses || {}),
          security: operation.security || spec.security || [],
          deprecated: operation.deprecated || false,
        });
      }
    }
  }

  return endpoints;
}

/**
 * Extract parameters from operation
 * @param {Array} operationParams - Operation-level parameters
 * @param {Array} pathParams - Path-level parameters
 * @returns {Array} Combined parameters
 */
function extractParameters(operationParams, pathParams) {
  const allParams = [...pathParams, ...operationParams];

  return allParams.map(param => ({
    name: param.name,
    in: param.in,
    required: param.required || false,
    type: param.type || param.schema?.type,
    description: param.description,
    schema: param.schema,
  }));
}

/**
 * Extract request body information
 * @param {Object} requestBody - Request body object
 * @returns {Object|null} Request body details
 */
function extractRequestBody(requestBody) {
  if (!requestBody) return null;

  const content = requestBody.content || {};
  const contentType = Object.keys(content)[0];

  if (!contentType) return null;

  return {
    required: requestBody.required || false,
    description: requestBody.description,
    contentType,
    schema: content[contentType]?.schema,
  };
}

/**
 * Extract response information
 * @param {Object} responses - Responses object
 * @returns {Object} Response details by status code
 */
function extractResponses(responses) {
  const extracted = {};

  for (const [code, response] of Object.entries(responses)) {
    const content = response.content || {};
    const contentType = Object.keys(content)[0];

    extracted[code] = {
      description: response.description,
      contentType,
      schema: contentType ? content[contentType]?.schema : null,
    };
  }

  return extracted;
}

/**
 * Extract schemas/models from Swagger specification
 * @param {Object} spec - Swagger specification
 * @returns {Object} Schemas object
 */
function extractSchemas(spec) {
  // OpenAPI 3.x
  if (spec.components?.schemas) {
    return spec.components.schemas;
  }

  // Swagger 2.0
  if (spec.definitions) {
    return spec.definitions;
  }

  return {};
}

/**
 * Fetch Swagger specs for multiple services
 * @param {Array} services - Array of service objects from discovery
 * @param {Object} options - Fetch options
 * @returns {Promise<Array>} Array of results
 */
async function fetchMultipleSpecs(services, options = {}) {
  // Parallelize all fetch operations for better performance (~90% faster)
  // Each service fetch is independent and can happen concurrently
  const promises = services.map(service =>
    fetchSwaggerSpec(service.devUrl, options)
      .then(result => ({
        ...service,
        swagger: result,
      }))
      .catch(error => ({
        ...service,
        swagger: {
          success: false,
          error: error.message,
        },
      }))
  );

  // Wait for all services to complete (not fail-fast on first error)
  // Individual service failures do not prevent other services from being fetched
  return Promise.all(promises);
}

module.exports = {
  fetchSwaggerSpec,
  fetchMultipleSpecs,
};
