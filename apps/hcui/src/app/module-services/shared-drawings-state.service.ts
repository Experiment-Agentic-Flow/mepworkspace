import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/shared/drawings/feature';
import { TakeoffService } from '@hcworkspace/hcui/old-takeoff/data-access';
import { map } from 'rxjs/operators';


@Injectable({ providedIn: 'root' })
export class SharedDrawingsStateService extends StateService {
  enableMultiSelection$: Observable<boolean> = of(true);
  enableReordering$: Observable<boolean> = of(true);
  constructor( private takeoffService: TakeoffService ) {
    super();
  }
  
  canDeleteDrawing(id: string): Observable<boolean> {
    //TODO: This kind of logics we can move into corresponding service/facade itself as we are using
    return this.takeoffService.getAllTakeoffRecordsByDrawingId(id).pipe(map(takeoff => takeoff.auditList.length < 1));
  }
}
