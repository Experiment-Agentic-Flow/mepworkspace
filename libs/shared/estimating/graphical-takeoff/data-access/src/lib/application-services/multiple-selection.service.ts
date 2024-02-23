import { Injectable } from '@angular/core';
import { combineLatest, map } from 'rxjs';
import { ActiveCanvasService } from '../framework/+state/active.canvas.service';
import { StateService } from './state.service';

@Injectable({
  providedIn: 'root',
})
export class MultipleSelectionService {
  canSelectMultipleAnnotationGroups$ = this.activeCanvasService.nextTakeoff$.pipe(map((nextTakeoff) => !nextTakeoff));

  constructor(private activeCanvasService: ActiveCanvasService, private stateService: StateService) {}
}
