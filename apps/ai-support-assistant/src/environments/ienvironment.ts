
export interface IEnvironment {
    readonly production: boolean|undefined;
    readonly type: 'dev' | 'stg' | 'prod'| null ;
    readonly region: 'NA' | 'EU'| null;
    readonly clientIdQ: string| null;
    readonly consumerKey: string| null;
    readonly productId: string| null;
    readonly redirectUrl: string| null;
    readonly tpaasUrl: string| null;
    readonly cmsAuthUrl: string| null;
    readonly agentName: string| null;
}

// This class is only used to provide a test instance of IEnvironment so we can check the keys of each environment file against it
// If you add a new field on IEnvironment, you need to add it here (null value is OK) in order for the tests to work
export class IEnvironmentTest implements IEnvironment {
    clientIdQ = null;
    consumerKey = null;
    productId = null;
    redirectUrl = null;
    tpaasUrl = null;
    production = undefined;
    type = null;
    region = null;
    cmsAuthUrl = null;
    agentName = null;
  }
