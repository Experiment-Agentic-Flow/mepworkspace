import { environment as defaults } from './environment';
import { environment as dev } from './environment.dev';
import { environment as stg } from './environment.stg';
import { environment as prod } from './environment.prod';
import { environment as prodEu } from './environment.prod-eu';
import { IEnvironmentTest } from './ienvironment';

describe('Environment File Validations', () => {

  const validateKeys = (environment): string => {

    const interfaceTestInstance = new IEnvironmentTest();
    const interfaceKeys = Object.keys(interfaceTestInstance);

    // For every environment file, ensure it contains all the keys, with valid values, that are in IEnvironmentTest
    for ( const interfaceKey of interfaceKeys ) {
      if ( !(interfaceKey in environment) ) {
        return `Key '${interfaceKey}' does not exist in ${environment.type} environment file`;
      } else if ( environment[interfaceKey] === null || environment[interfaceKey] === undefined ) {
        return `Invalid value '${environment[interfaceKey]}' for key '${interfaceKey}' in ${environment.type} environment file`;
      }
    }

    // Now check if any environment file has a key that has not been added to IEnvironmentTest (should prevent optional fields in the interface)
    const environmentKeys = Object.keys(environment);
    for ( const environmentKey of environmentKeys ) {
      if ( !(environmentKey in interfaceTestInstance) ) {
        return `Key '${environmentKey}' in '${environment.type}' environment file does not exist in environment interface test class`;
      }
    }

    return "";
  }

  it('default environment file should contain valid values for all fields in the environment interface', () => {
    const result = validateKeys(defaults);
    if ( result !== "" ) { fail(result) } // using fail() to show custom error message
    expect().nothing(); // nothing() prevents warning message that the test has no expectations
  });

  it('dev environment file should contain valid values for all fields in the environment interface', () => {
    const result = validateKeys(dev);
    if ( result !== "" ) { fail(result) }
    expect().nothing();
  });

  it('stage environment file should contain valid values for all fields in the environment interface', () => {
    const result = validateKeys(stg);
    if ( result !== "" ) { fail(result) }
    expect().nothing();
  });

  it('prod environment file should contain valid values for all fields in the environment interface', () => {
    const result = validateKeys(prod);
    if ( result !== "" ) { fail(result) }
    expect().nothing();
  });

  it('prod EU environment file should contain valid values for all fields in the environment interface', () => {
    const result = validateKeys(prodEu);
    if ( result !== "" ) { fail(result) }
    expect().nothing();
  });

});