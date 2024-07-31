
export interface IEnvironment {
    readonly production: boolean;
    readonly type: 'dev' | 'stg' | 'prod';
    readonly region: 'NA' | 'EU';
    readonly fmsEnvironment: string;
    readonly clientIdQ: string;
    readonly consumerKey: string;
    readonly productId: string;
    readonly redirectUrl: string;
    readonly tpaasUrl: string;

}

// This class is only used to provide a test instance of IEnvironment so we can check the keys of each environment file against it
// If you add a new field on IEnvironment, you need to add it here (null value is OK) in order for the tests to work
export class IEnvironmentTest implements IEnvironment {
    clientIdQ = null;
    consumerKey = null;
    productId = null;
    redirectUrl = null;
    tpaasUrl = null;
    production = null;
    type = null;
    region = null;
    fmsEnvironment = null;
  }
