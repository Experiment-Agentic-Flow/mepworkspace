import { Component, Input, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { LibraryTakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { Observable, Subject } from 'rxjs';
import { HcuiTakeoffLibraryFeatureStateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-library-takeoff-panel',
  templateUrl: './library-takeoff-panel.component.html',
  styleUrls: ['./library-takeoff-panel.component.scss'],
  providers: [LibraryTakeoffPanelFacade],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LibraryTakeoffPanelComponent implements OnDestroy {
  @Input() isAutoFittingsEnabled = false;

  unsubscribe$ = new Subject<void>();
  currency$: Observable<string>;

  constructor(
    private libraryTakeoffPanelFacade: LibraryTakeoffPanelFacade,
    private stateService: HcuiTakeoffLibraryFeatureStateService
  ) {}

  ngOnInit() {
    this.currency$ = this.stateService.currency$;
  }

  onTakeoffCommitted() {
    this.libraryTakeoffPanelFacade.takeoffCommitted();
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
