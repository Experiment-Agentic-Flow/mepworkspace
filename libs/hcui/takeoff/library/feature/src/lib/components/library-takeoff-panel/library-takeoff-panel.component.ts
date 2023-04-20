import { Component, Input, OnDestroy } from '@angular/core';
import { LibraryTakeoffFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Observable, Subject } from 'rxjs';
import { HcuiTakeoffLibraryFeatureStateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-libary-takeoff-panel',
  templateUrl: './library-takeoff-panel.component.html',
  styleUrls: ['./library-takeoff-panel.component.scss'],
})
export class LibraryTakeoffPanelComponent implements OnDestroy {
  @Input() isAutoFittingsEnabled = false;

  unsubscribe$ = new Subject();
  currency$: Observable<string>;

  constructor(
    private libraryFacade: LibraryTakeoffFacade,
    private stateService: HcuiTakeoffLibraryFeatureStateService
  ) {}

  ngOnInit() {
    this.currency$ = this.stateService.currency$;
  }

  onTakeoffCommitted() {
    this.libraryFacade.takeoffComitted();
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
