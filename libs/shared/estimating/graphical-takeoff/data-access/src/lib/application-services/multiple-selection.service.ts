import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { ActiveCanvasService } from '../framework/+state/active.canvas.service';

@Injectable({
  providedIn: 'root',
})
export class MultipleSelectionService {
  canSelectMultipleAnnotationGroups$ = this.activeCanvasService.takeoffInProgress$.pipe(
    map((takeoffInProgress) => !takeoffInProgress)
  );

  constructor(private activeCanvasService: ActiveCanvasService) {}
}
