
export interface IEnvironment {
    readonly production: boolean;
    readonly type: string;
    readonly fmsEnvironment: string
}

// This class is only used to provide a test instance of IEnvironment so we can check the keys of each environment file against it
// If you add a new field on IEnvironment, you need to add it here (null value is OK) in order for the tests to work
export class IEnvironmentTest implements IEnvironment {
    production = null;
    type = null;
    fmsEnvironment = null;
    
  }