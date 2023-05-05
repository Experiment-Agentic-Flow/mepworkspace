
export interface IEnvironment {
    readonly production: boolean;
    readonly type: string;
    readonly fmsEnvironment: string;
    readonly aptrinsicKey: string;
    readonly authenticationURI: string;
    readonly authorizationURI: string;
    readonly clientIdQ: string;
    readonly consumerKey: string;
    readonly productId: string;
    readonly redirectUrl: string;
    readonly tpaasUrl: string;
}

// This class is only used to provide a test instance of IEnvironment so we can check the keys of each environment file against it
// If you add a new field on IEnvironment, you need to add it here (null value is OK) in order for the tests to work
export class IEnvironmentTest implements IEnvironment {
    aptrinsicKey: string;
    authenticationURI: string;
    authorizationURI: string;
    clientIdQ: string;
    consumerKey: string;
    productId: string;
    redirectUrl: string;
    tpaasUrl: string;
    production = null;
    type = null;
    fmsEnvironment = null;
  }