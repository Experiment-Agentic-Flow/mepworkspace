import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'resultFileNamesTooltip' })
export class ResultFileNamesTooltipPipe implements PipeTransform {
  transform(fileNames: string[] | null | undefined): string {
    if (!Array.isArray(fileNames) || fileNames.length <= 1) {
      return '';
    }
    return fileNames.slice(1).join(', ');
  }
}
