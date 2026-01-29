import { PipeTransform, Pipe } from '@angular/core';

@Pipe({ name: 'noData', standalone: false })
export class NoDataPipe implements PipeTransform {
  transform(data: string): string {
    return data ? data : 'No data available';
  }
}