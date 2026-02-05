import { PipeTransform, Pipe } from '@angular/core';

@Pipe({ name: 'noData', standalone: false })
export class NoDataPipe implements PipeTransform {
  transform(data: string): string {
    let trimData = data?.trim();
    return trimData ? trimData : 'No data available';
  }
}