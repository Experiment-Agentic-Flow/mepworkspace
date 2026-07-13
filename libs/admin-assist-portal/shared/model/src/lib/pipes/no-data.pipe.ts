import { PipeTransform, Pipe } from '@angular/core';

@Pipe({ name: 'noData', standalone: false })
export class NoDataPipe implements PipeTransform {
  transform(data: string): string {
    if(data && typeof data === 'string') {
      data = data.trim();
    }
    
    return data ? data : 'No data available';
  }
}