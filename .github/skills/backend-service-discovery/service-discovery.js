/**
 * Backend Service Discovery
 *
 * Discovers backend services by parsing Angular InjectionToken files
 * and extracting API URLs, service endpoints, and configuration.
 */

const fs = require('fs');
const path = require('path');

/**
 * Patterns to match InjectionToken declarations with URI/URL patterns
 */
const TOKEN_PATTERNS = {
  // Matches: export const SOME_BASE_URI = new InjectionToken<...>(...
  tokenDeclaration: /export\s+const\s+(\w+(?:BASE_URI|HOST_URI|BASE_URL|HOST_URL))\s*=\s*new\s+InjectionToken/g,
  // Matches service path concatenation: platformServicesURI + "/servicepath"
  servicePath: /platformServicesURI\s*\+\s*['"`]([^'"`]+)['"`]/i,
  // Matches concatenation: URI + "/path"
  uriPlusPath: /\$\{[^}]*\}\s*\+\s*['"`]([^'"`]+)['"`]/i,
  // Matches direct string assignment in backticks
  directPath: /return\s+`([^`]*)`/i,
  // Matches direct URL assignment
  directUrl: /return\s+['"`](https?:\/\/[^'"`]+)['"`]/i,
};

/**
 * Environment resolution for PLATFORM_SERVICES_URI
 */
const PLATFORM_SERVICES_URI_MAP = {
  dev: 'https://dev-services.trimbleplatform.ninja',
  stg: 'https://stg-services.trimbleplatform.ninja',
  prod: {
    NA: 'https://services.trimbleplatform.com',
    EU: 'https://euservices.trimbleplatform.com',
  }
};

/**
 * Resolve PLATFORM_SERVICES_URI for a given environment and region
 * @param {string} environment - Environment type ('dev', 'stg', 'prod')
 * @param {string} region - Region ('NA' or 'EU'), defaults to 'NA'
 * @returns {string} Resolved base URL
 */
function resolvePlatformServicesUri(environment = 'dev', region = 'NA') {
  if (environment === 'prod') {
    return PLATFORM_SERVICES_URI_MAP.prod[region] || PLATFORM_SERVICES_URI_MAP.prod.NA;
  }
  return PLATFORM_SERVICES_URI_MAP[environment] || PLATFORM_SERVICES_URI_MAP.dev;
}

/**
 * Parse TypeScript tokens file to extract service URLs
 * @param {string} filePath - Path to tokens.ts file
 * @param {string} environment - Environment to resolve URLs for
 * @param {string} region - Region to resolve URLs for
 * @returns {Array} Array of discovered services
 */
function parseTokensFile(filePath, environment = 'dev', region = 'NA') {
  const services = [];

  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const domainName = extractDomainName(filePath);

    // Find all token declarations
    const tokenRegex = new RegExp(TOKEN_PATTERNS.tokenDeclaration.source, 'g');
    let match;

    while ((match = tokenRegex.exec(content)) !== null) {
      const tokenName = match[1];

      // Skip override tokens
      if (tokenName.includes('OVERRIDE')) continue;

      // Extract the factory function for this token
      const factoryMatch = extractTokenFactory(content, tokenName);

      if (factoryMatch) {
        const servicePath = factoryMatch.servicePath;
        const directUrl = factoryMatch.directUrl;

        if (servicePath) {
          // Construct URL from PLATFORM_SERVICES_URI + path
          const baseUrl = resolvePlatformServicesUri(environment, region);
          const fullUrl = baseUrl + servicePath;

          services.push({
            name: inferServiceName(tokenName, fullUrl),
            domain: domainName,
            tokenName: tokenName,
            servicePath: servicePath,
            devUrl: fullUrl,
            stgUrl: resolvePlatformServicesUri('stg', region) + servicePath,
            prodUrl: resolvePlatformServicesUri('prod', region) + servicePath,
            discoveredFrom: path.basename(filePath),
            filePath: filePath,
            hasOverride: content.includes(`${tokenName.replace('BASE_URI', 'HOST_URI_OVERRIDE')}`),
          });
        } else if (directUrl) {
          // Direct URL specified in factory
          services.push({
            name: inferServiceName(tokenName, directUrl),
            domain: domainName,
            tokenName: tokenName,
            servicePath: null,
            devUrl: directUrl,
            discoveredFrom: path.basename(filePath),
            filePath: filePath,
            hasOverride: false,
          });
        }
      }
    }
  } catch (error) {
    console.warn(`Failed to parse ${filePath}:`, error.message);
  }

  return services;
}

/**
 * Extract token factory function body
 * @param {string} content - File content
 * @param {string} tokenName - Token name to find
 * @returns {Object|null} Extracted factory details
 */
function extractTokenFactory(content, tokenName) {
  // Find the token declaration
  const tokenStart = content.indexOf(`export const ${tokenName}`);
  if (tokenStart === -1) return null;

  // Find the closing of this token declaration
  // Look for the next 'export' or 'function' declaration, or end of file
  let tokenEnd = content.indexOf('\nexport ', tokenStart + 1);
  if (tokenEnd === -1) tokenEnd = content.indexOf('\nfunction ', tokenStart + 1);
  if (tokenEnd === -1) tokenEnd = content.length;

  const tokenBlock = content.substring(tokenStart, tokenEnd);

  // Extract the factory function body
  const factoryStart = tokenBlock.indexOf('factory:');
  if (factoryStart === -1) return null;

  const factorySection = tokenBlock.substring(factoryStart);

  // Try to extract service path from different patterns
  let servicePath = null;
  let directUrl = null;

  // Pattern 1: platformServicesURI + "/path"
  const pathMatch = factorySection.match(TOKEN_PATTERNS.servicePath);
  if (pathMatch) {
    servicePath = pathMatch[1];
  } else {
    // Pattern 2: URI + "/path"
    const uriPathMatch = factorySection.match(TOKEN_PATTERNS.uriPlusPath);
    if (uriPathMatch) {
      servicePath = uriPathMatch[1];
    } else {
      // Pattern 3: Direct URL in return statement
      const directUrlMatch = factorySection.match(TOKEN_PATTERNS.directUrl);
      if (directUrlMatch) {
        directUrl = directUrlMatch[1];
      } else {
        // Pattern 4: Path in template literals
        const templateMatch = factorySection.match(TOKEN_PATTERNS.directPath);
        if (templateMatch) {
          const template = templateMatch[1];
          // Try to extract path from template
          const pathInTemplate = template.match(/\/\w+/);
          if (pathInTemplate) {
            servicePath = pathInTemplate[0];
          }
        }
      }
    }
  }

  return {
    servicePath: servicePath,
    directUrl: directUrl,
  };
}

/**
 * Parse TypeScript environment file to extract service URLs
 * @param {string} filePath - Path to environment file
 * @returns {Array} Array of discovered services
 */
function parseEnvironmentFile(filePath) {
  const services = [];

  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const appName = extractAppName(filePath);

    // Extract all URL patterns
    const URL_PATTERNS = [
      /(\w+(?:Url|URI|BaseUrl|ServiceUrl|EndPoint))\s*:\s*['"`]([^'"`]+)['"`]/gi,
      /apiUrl\s*:\s*['"`]([^'"`]+)['"`]/gi,
      /baseUrl\s*:\s*['"`]([^'"`]+)['"`]/gi,
    ];

    for (const pattern of URL_PATTERNS) {
      const regex = new RegExp(pattern.source, pattern.flags);
      let match;

      while ((match = regex.exec(content)) !== null) {
        const propertyName = match[1] || 'apiUrl';
        const url = match[2] || match[1];

        // Skip non-HTTP URLs and internal references
        if (!url.startsWith('http')) continue;
        if (url.includes('localhost') && !process.env.INCLUDE_LOCALHOST) continue;

        services.push({
          name: inferServiceName(propertyName, url),
          domain: 'environment',
          propertyName: propertyName,
          devUrl: url,
          discoveredFrom: path.basename(filePath),
          filePath: filePath,
        });
      }
    }
  } catch (error) {
    console.warn(`Failed to parse ${filePath}:`, error.message);
  }

  return services;
}

/**
 * Extract app name from file path (legacy environment files)
 * @param {string} filePath - Path to environment file
 * @returns {string} App name
 */
function extractAppName(filePath) {
  const match = filePath.match(/apps\/([^\/]+)\//);
  return match ? match[1] : 'unknown';
}

/**
 * Extract domain name from tokens.ts file path
 * Example: libs/hcui/takeoff/tokens.ts → 'hcui'
 * Example: libs/hcui/closeout/tokens.ts → 'hcui'
 * Example: libs/shared/estimate/api/tokens.ts → 'shared'
 * @param {string} filePath - Path to tokens.ts file
 * @returns {string} Domain name
 */
function extractDomainName(filePath) {
  const pathParts = filePath.split(path.sep);
  const libsIndex = pathParts.indexOf('libs');
  if (libsIndex !== -1 && libsIndex < pathParts.length - 1) {
    return pathParts[libsIndex + 1]; // Return the first folder after 'libs'
  }
  return 'unknown';
}

/**
 * Infer service name from property name and URL
 * @param {string} propertyName - Property name (e.g., 'reportServiceUrl')
 * @param {string} url - Service URL
 * @returns {string} Inferred service name
 */
function inferServiceName(propertyName, url) {
  let name = propertyName;

  // For token-based names (all uppercase with underscores, may include numbers)
  if (/^[A-Z0-9_]+$/.test(propertyName)) {
    // Convert CLOSEOUT_CONFIG_BASE_URI → Closeout Config
    // Convert MODEL3D_QUANTITY_TAKEOFF_BASE_URI → Model3d Quantity Takeoff
    name = propertyName
      .replace(/_BASE_URI|_BASE_URL|_HOST_URI|_HOST_URL|_URL|_URI$/i, '') // Remove suffix
      .split('_')
      .map(word => {
        if (word.length === 0) return '';
        // Capitalize first letter, lowercase the rest
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      })
      .filter(word => word.length > 0)
      .join(' ');
  } else {
    // For camelCase property names
    name = propertyName
      .replace(/Url|URI|BaseUrl|ServiceUrl|EndPoint/gi, '')
      .replace(/([A-Z])/g, ' $1')
      .trim();
  }

  // If name is empty or too generic, try to extract from URL
  if (!name || name === 'api' || name === 'base') {
    // Try to extract from URL path
    const urlMatch = url.match(/\/([^\/]+)\/(?:v\d+|api)/i);
    if (urlMatch) {
      name = urlMatch[1].replace(/-/g, ' ');
    } else {
      const domainMatch = url.match(/\/\/([^\/\.]+)/);
      name = domainMatch ? domainMatch[1] : 'API';
    }
  }

  // Capitalize first letter of each word
  return name
    .split(' ')
    .filter(word => word.length > 0)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Find all tokens.ts files recursively in libs directory
 * @param {string} libsDir - Path to libs directory
 * @param {string[]} domains - Specific domains to scan (optional, scans all if not provided)
 * @returns {Array} Array of file paths
 */
function findTokensFiles(libsDir, domains = null) {
  const files = [];

  try {
    const scanDirectory = (dir, depth = 0) => {
      // Don't scan too deep (tokens.ts should be within 5 levels)
      if (depth > 5) return;

      const entries = fs.readdirSync(dir);

      for (const entry of entries) {
        const fullPath = path.join(dir, entry);
        const stat = fs.statSync(fullPath);

        // Filter by domain if specified
        if (depth === 0 && domains && !domains.includes(entry)) {
          continue;
        }

        if (stat.isDirectory()) {
          // Recurse into subdirectories
          scanDirectory(fullPath, depth + 1);
        } else if (entry === 'tokens.ts') {
          // Found a tokens file
          files.push(fullPath);
        }
      }
    };

    scanDirectory(libsDir, 0);
  } catch (error) {
    console.warn(`Failed to scan ${libsDir}:`, error.message);
  }

  return files;
}

/**
 * Discover all backend services in the workspace
 * @param {Object} options - Discovery options
 * @param {string} options.workspaceRoot - Path to workspace root
 * @param {string} options.environment - Environment to scan ('dev', 'stg', 'prod')
 * @param {string} options.region - Region to resolve URLs for ('NA', 'EU')
 * @param {string[]} options.domains - Specific domains to scan (optional, scans all if not provided)
 * @returns {Promise<Object>} Discovered services catalog
 */
async function discoverServices(options = {}) {
  const {
    workspaceRoot = process.cwd(),
    environment = 'dev',
    region = 'NA',
    domains = null,
  } = options;

  const libsDir = path.join(workspaceRoot, 'libs');
  const services = [];
  const errors = [];
  const scannedFiles = [];

  if (!fs.existsSync(libsDir)) {
    throw new Error(`Libs directory not found: ${libsDir}`);
  }

  // Find all tokens.ts files
  const tokenFiles = findTokensFiles(libsDir, domains);
  scannedFiles.push(...tokenFiles);

  if (tokenFiles.length === 0) {
    // Fallback to scanning environment files in apps
    const appsDir = path.join(workspaceRoot, 'apps');
    if (fs.existsSync(appsDir)) {
      const appDirs = fs.readdirSync(appsDir).filter(name => {
        const appPath = path.join(appsDir, name);
        return fs.statSync(appPath).isDirectory();
      });

      for (const app of appDirs) {
        const envDir = path.join(appsDir, app, 'src', 'environments');

        if (!fs.existsSync(envDir)) {
          continue;
        }

        for (const envFile of ['environment.ts', `environment.${environment}.ts`]) {
          const envPath = path.join(envDir, envFile);

          if (fs.existsSync(envPath)) {
            scannedFiles.push(envPath);
            try {
              const appServices = parseEnvironmentFile(envPath);
              services.push(...appServices);
            } catch (error) {
              errors.push({
                app,
                file: envFile,
                error: error.message,
              });
            }
          }
        }
      }
    }
  } else {
    // Parse tokens files
    for (const tokenFile of tokenFiles) {
      try {
        const fileServices = parseTokensFile(tokenFile, environment, region);
        services.push(...fileServices);
      } catch (error) {
        errors.push({
          file: path.relative(workspaceRoot, tokenFile),
          error: error.message,
        });
      }
    }
  }

  // Deduplicate services
  const uniqueServices = deduplicateServices(services);

  return {
    totalServices: uniqueServices.length,
    environment,
    region,
    scannedFiles: scannedFiles.length,
    services: uniqueServices,
    errors: errors.length > 0 ? errors : undefined,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Deduplicate services by token name or URL
 * @param {Array} services - Array of services
 * @returns {Array} Deduplicated services
 */
function deduplicateServices(services) {
  const seen = new Map();
  const unique = [];

  for (const service of services) {
    // For token-based services, deduplicate by token name
    // For environment-based services, deduplicate by devUrl
    const key = service.tokenName || service.devUrl;

    if (!seen.has(key)) {
      seen.set(key, true);
      unique.push(service);
    }
  }

  return unique;
}

/**
 * Find services for a specific domain
 * @param {string} domainName - Name of the domain (e.g., 'hcui', 'shared')
 * @param {Object} options - Discovery options
 * @returns {Promise<Array>} Services for the domain
 */
async function findServicesForDomain(domainName, options = {}) {
  const catalog = await discoverServices({ ...options, domains: [domainName] });
  return catalog.services;
}

/**
 * Find services for a specific app (legacy, for backwards compatibility)
 * @param {string} appName - Name of the app
 * @param {Object} options - Discovery options
 * @returns {Promise<Array>} Services for the app
 */
async function findServicesForApp(appName, options = {}) {
  const catalog = await discoverServices(options);
  return catalog.services.filter(s => s.app === appName);
}

module.exports = {
  discoverServices,
  findServicesForDomain,
  findServicesForApp,
  parseEnvironmentFile,
  parseTokensFile,
  resolvePlatformServicesUri,
};
