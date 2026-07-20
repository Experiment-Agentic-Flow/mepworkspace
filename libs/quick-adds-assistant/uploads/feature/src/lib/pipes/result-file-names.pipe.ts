import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'resultFileNames' })
export class ResultFileNamesPipe implements PipeTransform {
  transform(fileNames: string[] | null | undefined): string {
    if (!Array.isArray(fileNames) || fileNames.length === 0) {
      return '';
    }
    if (fileNames.length === 1) {
      return fileNames[0];
    }
    return `${fileNames[0]}, + ${fileNames.length - 1}`;
  }
}
