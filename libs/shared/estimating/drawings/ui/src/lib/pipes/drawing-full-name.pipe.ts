import { Pipe, PipeTransform } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { DrawingRename } from '@hcworkspace/shared/estimating/auto-rename/model';

@Pipe({
  name: 'drawingFullName',
  pure: false,
  standalone: true
})
export class DrawingFullNamePipe implements PipeTransform {
  transform(drawing: Drawing | DrawingRename): string {
    if (!drawing) {
      return '';
    }

    const drawingName = (drawing as Drawing).name || (drawing as DrawingRename).originalDrawingName;
    const drawingNumberText = (drawing as Drawing).numberText || (drawing as DrawingRename).originalNumberText;

    if (drawingNumberText && drawingName) {
      return `${drawingNumberText} - ${drawingName}`;
    } else {
      return drawingName;
    }
  }
}
