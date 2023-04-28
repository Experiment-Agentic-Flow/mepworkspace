export enum DataTransformationType {
  Default,
  JsonParse,
}

export type DataInput<T> = {
  [Property in keyof T]: DataTransformationType;
};

export class PortalConfigurationManager {
  
  private _inputObjectName = 'inputDataBoundObject';

  public getConfig<T extends PortalConfigBase>(dataInput: DataInput<T>): T {
    let result = {};
    if (!dataInput) {
      console.log('dataInput is null');
      return;
    }
    if (!window[this._inputObjectName]) {
      console.log('Input BoundObject not Found');
      return;
    }

    Object.keys(dataInput).forEach((key) => {
      const value = this.getProperty(key, dataInput[key]);
      console.log(key + ":" + value);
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
  discipline: string;
  category: string;
  featureFlags: Record<string, boolean>;
}
