import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'propertyPath',
})
export class PropertyPathPipe implements PipeTransform {
  private readonly unknown = 'Unknown';
  
  transform(value: any, path: string): any {
    if (Array.isArray(value) || typeof value === 'string' || !(value instanceof Object) || !path) {
      return value;
    } else if (path.includes('.')) {
      const splitName: string[] = path.split(/\.(.+)/, 2);
      let continueValue = value[splitName[0]];
      if (splitName[0].includes('[')) {
        const arrayName = splitName[0].substring(0, splitName[0].indexOf('['));
        if (splitName[0].includes('=')) {
          const propertyName = splitName[0].substring(splitName[0].indexOf('[') + 1, splitName[0].indexOf('='));
          const propertyValue = splitName[0].substring(splitName[0].indexOf('=') + 1, splitName[0].indexOf(']'));
          continueValue = value[arrayName].find((item) => item[propertyName] === propertyValue);
        } else {
          const indexValue = path.substring(path.indexOf('[') + 1, path.indexOf(']'));
          continueValue = value[arrayName][indexValue];
        }
      }
      return this.transform(continueValue, splitName[1]);
    } else {
      if (path.includes('[')) {
        const arrayName = path.substring(0, path.indexOf('['));
        const indexValue = path.substring(path.indexOf('[') + 1, path.indexOf(']'));
        return value[arrayName][indexValue];
      }
      return typeof value[path] === 'undefined' || value[path] === null ? this.unknown : value[path];
    }
  }
}
