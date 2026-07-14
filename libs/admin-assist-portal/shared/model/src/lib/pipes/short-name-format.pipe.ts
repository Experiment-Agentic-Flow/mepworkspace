import { PipeTransform, Pipe } from '@angular/core';

@Pipe({ name: 'shortName', standalone: false })
export class ShortNameFormatPipe implements PipeTransform {
  transform(fullName: string | null | undefined): string {
    const names = fullName?.trim().split(' ');
    
    return names && names.length > 1 ? `${names[0][0]}. ${names[1]}` : 'No name available.';
  }
}