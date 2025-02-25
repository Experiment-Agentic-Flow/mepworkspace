import { environment as defaults } from './environment';
import { environment as dev } from './environment.dev';
import { environment as stg } from './environment.stg';
import { environment as prodEu } from './environment.prod-eu';
import { environment as prodNa } from './environment.prod';
import { IEnvironment, IEnvironmentTest } from './ienvironment';

describe('Environment File Validations', () => {
  const validateKeys = (environment): string => {
    const interfaceTestInstance = new IEnvironmentTest();
    const interfaceKeys = Object.keys(interfaceTestInstance);

    // For every environment file, ensure it contains all the keys, with valid values, that are in IEnvironmentTest
    for (const interfaceKey of interfaceKeys) {
      if (!(interfaceKey in environment)) {
        return `Key '${interfaceKey}' does not exist in ${environment.type} environment file`;
      } else if (environment[interfaceKey] === null || environment[interfaceKey] === undefined) {
        return `Invalid value '${environment[interfaceKey]}' for key '${interfaceKey}' in ${environment.type} environment file`;
      }
    }

    // Now check if any environment file has a key that has not been added 
    // to IEnvironmentTest (should prevent optional fields in the interface)
    const environmentKeys = Object.keys(environment);
    for (const environmentKey of environmentKeys) {
      if (!(environmentKey in interfaceTestInstance)) {
        return `Key '${environmentKey}' in '${environment.type}' environment file does not exist in environment interface test class`;
      }
    }

    return '';
  };

  [
    { name: 'default', file: defaults },
    { name: 'dev', file: dev },
    { name: 'stage', file: stg },
    { name: 'prod EU', file: prodEu },
    { name: 'prod NA', file: prodNa },
  ].forEach((testCase) => {
    it(`${testCase.name} environment file should contain valid values for all fields in the environment interface`, () => {
      const result = validateKeys(testCase.file);
      if (result !== '') {
        fail(result);
      }
    });
  });
});

describe('Environment Variables', () => {
  let environment: IEnvironment;
  const originalHostname = 'stg-vendorweb3d';

  beforeEach(() => {
    jest.resetModules();
  });

  afterAll(() => {
    Object.defineProperty(window, 'location', {
      value: { hostname: originalHostname },
      writable: true,
    });
  });

  const loadEnvironment = async (mockHostname: string): Promise<IEnvironment> => {
    Object.defineProperty(window, 'location', {
      value: { hostname: mockHostname },
      writable: true,
    });

    jest.resetModules(); // Clear module cache so `isStage` is re-evaluated
    const envModule = await import('./environment.stg'); // Re-import the module
    return envModule.environment;
  };

  it('should use staging config when hostname includes "stg-vendorweb3d"', async () => {
    environment = await loadEnvironment('stg-vendorweb3d');

    expect(environment.consumerKey).toBe('17961390-ecdf-45f9-a9b3-289aca95c00b');
    expect(environment.productId).toBe('58fa4534-8938-47e1-a877-35e0a2c9d436');
    expect(environment.redirectUrl).toBe('https://stg-vendorweb3d.mepdevelopment.net/login');
    expect(environment.tpaasUrl).toContain('mep_vendorweb3d_stg');
  });

  it('should use QA config when hostname does not include "stg-vendorweb3d"', async () => {
    environment = await loadEnvironment('qa-vendorweb3d');

    expect(environment.consumerKey).toBe('a3f1e44a-e642-4f25-993a-f7f23750f6a0');
    expect(environment.productId).toBe('57f30bf5-affb-4388-be70-69298e8c97d0');
    expect(environment.redirectUrl).toBe('https://qa-vendorweb3d.mepdevelopment.net/login');
    expect(environment.tpaasUrl).toContain('mep_vendorweb3d_qa');
  });
});
