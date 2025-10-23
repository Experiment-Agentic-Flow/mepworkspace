import { environment as defaults } from './environment';
import { environment as dev } from './environment.dev';
import { environment as stg } from './environment.stg';
import { IEnvironmentTest } from './ienvironment';

describe('Environment File Validations', () => {
  interface EnvironmentValidationResult {
    isValid: boolean;
    errorMessage: string;
  }

  interface EnvironmentTestCase {
    name: string;
    file: any; // Using any since we don't know the exact environment structure
  }

  const validateKeys = (environment: any): string => {
    const interfaceTestInstance = new IEnvironmentTest();
    const interfaceKeys: string[] = Object.keys(interfaceTestInstance);

    // For every environment file, ensure it contains all the keys, with valid values, that are in IEnvironmentTest
    for (const interfaceKey of interfaceKeys) {
      if (!(interfaceKey in environment)) {
        return `Key '${interfaceKey}' does not exist in ${environment.type} environment file`;
      } else if (environment[interfaceKey] === null || environment[interfaceKey] === undefined) {
        return `Invalid value '${environment[interfaceKey]}' for key '${interfaceKey}' in ${environment.type} environment file`;
      }
    }

    // Now check if any environment file has a key that has not been added to IEnvironmentTest (should prevent optional fields in the interface)
    const environmentKeys: string[] = Object.keys(environment);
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
    { name: 'stage', file: stg }
  ].forEach((testCase) => {
    it(`${testCase.name} environment file should contain valid values for all fields in the environment interface`, () => {
      const result = validateKeys(testCase.file);
      if (result !== '') {
        fail(result);
      } // using fail() to show custom error message
      
    });
  });
});
