import { Component, OnInit } from '@angular/core';
import { map } from 'rxjs/operators';
import { Observable, combineLatest } from 'rxjs';
import { DrawingsNavigationService } from '../../application-services/drawings-navigation.service';
import { DrawingsFacade, Drawing } from '@hcworkspace/shared/drawings/data-access';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-takeoff-options',
  templateUrl: './takeoff-options.component.html',
  styleUrls: ['./takeoff-options.component.scss']
})
export class TakeoffOptionsComponent implements OnInit {

  private _drawings$: Observable<Drawing[]>;
  hideSystems$: Observable<boolean>;
  showContinueWithoutDrawings$: Observable<boolean>;
  scheduleItemsFeatureFlag$: Observable<boolean>;

  get drawings$(): Observable<Drawing[]> {
    return this._drawings$;
  }
  get showSelectSystems$(): Observable<boolean> {
    return this.drawingsFacade.allDrawings$.pipe(
      map((drawings) => drawings.filter((x) => x.isDigitalDrawing).length > 0)
    );
  }

  constructor(
    private drawingsFacade: DrawingsFacade,
    navService: DrawingsNavigationService,
    private stateService: StateService,
  ) {
    this.hideSystems$ = navService.hideSystems$;
  }

  ngOnInit() {
    this.scheduleItemsFeatureFlag$ = this.stateService.featureScheduleItems$;
    this._drawings$ = combineLatest([this.drawingsFacade.allDrawings$, this.drawingsFacade.convertingDrawings$]).pipe(
      map(([all, converting]) => [...all.filter((d) => d.isDigitalDrawing), ...converting])
    );

    this.showContinueWithoutDrawings$ = this._drawings$.pipe(
      map((drawings) => {
        if (drawings.length === 0) {
          return true;
        }
        return false;
      })
    );
  }

}
