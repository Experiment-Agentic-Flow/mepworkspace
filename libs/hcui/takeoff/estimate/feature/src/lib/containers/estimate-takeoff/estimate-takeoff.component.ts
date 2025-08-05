import { Component, Signal, ViewChild, computed, inject } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { NavigationSkipped, Router } from '@angular/router';
import { CoreTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { SplitWindowDrawingFacade } from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TakeoffContainerType } from '@hcworkspace/takeoff/estimate/model';
import { BehaviorSubject, Observable } from 'rxjs';
import { distinctUntilChanged, filter } from 'rxjs/operators';
import { FeatureFlags } from '../../../../../takeoff-flags';
import { AdaptiveLayoutTakeoffContainerComponent } from '../../components/adaptive-layout-takeoff-container/adaptive-layout-takeoff-container.component';

@Component({
  selector: 'mep-estimate-takeoff',
  templateUrl: './estimate-takeoff.component.html',
  styleUrls: ['./estimate-takeoff.component.scss'],
  providers: [TakeoffPanelFacade],
  standalone: false,
})
export class EstimateTakeoffComponent {
  @ViewChild(AdaptiveLayoutTakeoffContainerComponent) takeoffContainer: AdaptiveLayoutTakeoffContainerComponent;

  disableTakeoff = false;
  activeContainer: TakeoffContainerType = TakeoffContainerType.AuditTrail;

  private readonly coreTakeoffFacade = inject(CoreTakeoffFacade);
  private readonly router = inject(Router);
  private readonly customItemTakeoffFacade = inject(CustomItemsTakeoffFacade);
  private readonly splitWindowDrawingFacade = inject(SplitWindowDrawingFacade);
  private readonly featureFlagsApi = inject(FeatureFlagsApi);

  private separateWindowsModeSubject = new BehaviorSubject<boolean>(false);
  private readonly isSplitAuditTrailEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_ImproveAuditTrailVisibility
  );
  showExpandCollapseButton = this.isSplitAuditTrailEnabled();
  private readonly shouldUseSplitAuditTrailLayout: Signal<boolean> = computed(() => this.isSplitAuditTrailEnabled());
  isSplitAuditTrailMode$: Observable<boolean> = toObservable(this.shouldUseSplitAuditTrailLayout);

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationSkipped && event.url == '/estimate-takeoff'),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        if (this.activeContainer !== TakeoffContainerType.AuditTrail) {
          this.setActiveContainer(TakeoffContainerType.AuditTrail);
        }
      });

    this.splitWindowDrawingFacade.isWindowDrawingDetached$
      .pipe(distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((isDetached) => {
        // Set the separate windows mode based on whether windows are separate or combined
        this.separateWindowsModeSubject.next(isDetached);
      });

    this.coreTakeoffFacade.takeoffStarted$.pipe(takeUntilDestroyed()).subscribe((takeoff) => {
      this.disableTakeoff = takeoff.isLinked;
    });
  }

  toggleSeparateWindowsMode(enable: boolean) {
    this.separateWindowsModeSubject.next(enable);
  }

  onReplacementSuccess() {
    this.customItemTakeoffFacade.loadCustomItems();
  }

  onTakeoffToolbarMenuClicked(containerType: TakeoffContainerType) {
    this.setActiveContainer(containerType);
  }

  onSelectItemIdFromAuditTrail(id: string | null | undefined) {
    // Only forward if id is a non-empty string
    if (typeof id === 'string' && id.trim().length > 0) {
      this.splitWindowDrawingFacade.selectAnnotationByEstimateLineItemId(id);
    }
  }

  private setActiveContainer(container: TakeoffContainerType) {
    this.activeContainer = container;

    // If the container being set is the audit trail, make sure to refresh it
    if (container === TakeoffContainerType.AuditTrail && this.takeoffContainer) {
      setTimeout(() => {
        this.takeoffContainer.refreshAuditTrail();
      }, 0);
    }
  }
}
