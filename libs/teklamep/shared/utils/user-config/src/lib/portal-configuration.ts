export enum DataTransformationType {
  Default,
  JsonParse,
}

export type DataInput<T> = {
  [Property in keyof T]: DataTransformationType;
};

export class PortalConfigurationManager {
  private _inputObjectName = 'inputDataBoundObject';

  public getConfig<T extends PortalConfigBase>(object: DataInput<T>): T {
    let result = {};
    if (!object) {
      throw new Error('object cannot be null');
    }

    Object.keys(object).forEach((key) => {
      const value = this.getProperty(key, object[key]);
      result[key] = value;
    });

    return result as T;
  }

  private getProperty(key: string, dataType: DataTransformationType): any {
    let result: any;
    try {
      result = window[this._inputObjectName].getHostProperty(key);
      if (dataType === DataTransformationType.JsonParse) {
        result = JSON.parse(result);
      }
    } catch {
      console.log(`Key ${key} couldn't be set`);
    }
    return result;
  }
}

export interface PortalConfigBase {
  accessToken: string;
  consent: string;
  featureFlags: Record<string, boolean>;
}
