import { Component, Input, OnDestroy } from '@angular/core';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Observable, Subject } from 'rxjs';
import { HcuiTakeoffLibraryFeatureStateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-libary-takeoff-panel',
  templateUrl: './library-takeoff-panel.component.html',
  styleUrls: ['./library-takeoff-panel.component.scss'],
})
export class LibraryTakeoffPanelComponent implements OnDestroy {
  @Input() panelHeight = 'calc(100vh - 86px)';
  @Input() panelTopPosition: string = '39px';
  @Input() isAutoFittingsEnabled = false;

  unsubscribe$ = new Subject();
  isTakeoffLoaded$ = this.sharedTakeoffFacade.isTakeoffLoaded$;
  currency$: Observable<string>;

  constructor(
    private sharedTakeoffFacade: SharedTakeoffFacade,
    private stateService: HcuiTakeoffLibraryFeatureStateService
  ) {}

  ngOnInit() {
    this.currency$ = this.stateService.currency$;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
