import { Component, Input, OnDestroy, Signal } from '@angular/core';
import { LibraryTakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { Observable, Subject } from 'rxjs';
import { HcuiTakeoffLibraryFeatureStateService } from '../../application-services/state.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../library-flags';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

@Component({
  selector: 'mep-library-takeoff-panel',
  templateUrl: './library-takeoff-panel.component.html',
  styleUrls: ['./library-takeoff-panel.component.scss'],
  providers: [LibraryTakeoffPanelFacade],
  standalone: false,
})
export class LibraryTakeoffPanelComponent implements OnDestroy {
  readonly isTruEst_DEV_ImproveWBS_TakeoffPanel: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_ImproveWBS_TakeoffPanel
  );
  @Input() isAutoFittingsEnabled = false;

  unsubscribe$ = new Subject<void>();
  currency$: Observable<string>;

  constructor(
    private libraryTakeoffPanelFacade: LibraryTakeoffPanelFacade,
    private stateService: HcuiTakeoffLibraryFeatureStateService,
    private featureFlagsApi: FeatureFlagsApi
  ) {}

  ngOnInit() {
    this.currency$ = this.stateService.currency$;
  }

  onTakeoffCommitted(annotationGroups: AnnotationGroup[] | null) {
    this.libraryTakeoffPanelFacade.takeoffCommitted(annotationGroups);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
