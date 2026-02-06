import { PipeTransform, Pipe } from '@angular/core';

@Pipe({ name: 'commaSeparator', standalone: false })
export class CommaSeparatorPipe implements PipeTransform {
  transform(data: Array<string>): string {    
    return data && data.length > 0 ? data.join(', ') : 'No data available';
  }
}