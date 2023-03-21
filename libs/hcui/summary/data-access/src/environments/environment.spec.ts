import { environment as defaults } from './environment';
import { environmentDev as dev } from './environment.dev';
import { environmentStg as stg } from './environment.stg';
import { environmentProd as prod } from './environment.prod';
import { environmentProdLocal as prodLocal } from './environment.prod-local';
import { environmentProdEu as prodEu } from './environment.prod-eu';
import { environmentProdLocalEu as prodLocalEu } from './environment.prod-local-eu';
import { IEnvironmentTest } from './ienvironment';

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

    // Now check if any environment file has a key that has not been added to IEnvironmentTest (should prevent optional fields in the interface)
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
    { name: 'stg', file: stg },
    { name: 'prod', file: prod },
    { name: 'prod EU', file: prodEu },
    { name: 'prod local', file: prodLocal },
    { name: 'prod local EU', file: prodLocalEu }
  ].forEach((testCase) => {
    it(`${testCase.name} environment file should contain valid values for all fields in the environment interface`, () => {
      const result = validateKeys(testCase.file);
      if (result !== '') {
        fail(result);
      } // using fail() to show custom error message
      expect().nothing(); // nothing() prevents warning message that the test has no expectations
    });
  });
});