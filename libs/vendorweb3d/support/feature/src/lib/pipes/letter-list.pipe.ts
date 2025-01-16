import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'letterList' })
export class LetterListPipe implements PipeTransform {
  baseAsciiCode = 97;
  transform(value: number): string {
    return String.fromCharCode(this.baseAsciiCode + value);
  }
}
