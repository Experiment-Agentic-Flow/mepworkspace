import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';

@Injectable({
  providedIn: 'root',
})
export class MultipleSelectionService {
  canSelectMultipleAnnotationGroups$ = this.sharedGraphicalTakeoffFacade.takeoffInProgress$.pipe(
    map((takeoffInProgress) => !takeoffInProgress)
  );

  constructor(private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade) {}
}
