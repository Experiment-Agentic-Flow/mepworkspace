import { Pipe, PipeTransform } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

@Pipe({
  name: 'drawingFullName',
  pure: false,
  standalone: true
})
export class DrawingFullNamePipe implements PipeTransform {
  transform(drawing: Drawing): string {
    if (!drawing) {
      return '';
    }

    if (drawing.numberText) {
      return `${drawing.numberText} - ${drawing.name}`;
    } else {
      return drawing.name;
    }
  }
}
