import { Component, OnInit, ViewChild, Signal, computed, inject } from '@angular/core';
import { NavigationSkipped, Router } from '@angular/router';
import { CoreTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { SplitWindowDrawingFacade } from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { BehaviorSubject, Observable } from 'rxjs';
import { distinctUntilChanged, filter } from 'rxjs/operators';
import { AdaptiveLayoutTakeoffContainerComponent } from '../../components/adaptive-layout-takeoff-container/adaptive-layout-takeoff-container.component';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../takeoff-flags';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { TakeoffToolbarItemsService } from '@hcworkspace/takeoff/estimate/data-access';

@Component({
  selector: 'mep-estimate-takeoff',
  templateUrl: './estimate-takeoff.component.html',
  styleUrls: ['./estimate-takeoff.component.scss'],
  providers: [TakeoffPanelFacade],
  standalone: false,
})
export class EstimateTakeoffComponent implements OnInit {
  @ViewChild(AdaptiveLayoutTakeoffContainerComponent) takeoffContainer: AdaptiveLayoutTakeoffContainerComponent;

  disableTakeoff = false;
  activeBottomPanel: TakeoffBottomPanelType = TakeoffBottomPanelType.AuditTrail;

  private readonly coreTakeoffFacade = inject(CoreTakeoffFacade);
  private readonly router = inject(Router);
  private readonly customItemTakeoffFacade = inject(CustomItemsTakeoffFacade);
  private readonly splitWindowDrawingFacade = inject(SplitWindowDrawingFacade);
  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  private takeoffToolbarItemsService = inject(TakeoffToolbarItemsService);

  readonly showHvacTakeoff = this.takeoffToolbarItemsService.showHvacTakeoff();
  readonly showAssembliesTakeoff = this.takeoffToolbarItemsService.showAssembliesTakeoff();
  readonly showEstimateAssembliesTakeoff = this.takeoffToolbarItemsService.showEstimateAssembliesTakeoff();
  readonly showRecommendedTakeoff = this.takeoffToolbarItemsService.showRecommendedTakeoff();
  readonly designationsEnabled = this.takeoffToolbarItemsService.designationsEnabled();
  readonly isAutoFittingsEnabled = this.takeoffToolbarItemsService.isAutoFittingsEnabled();

  private separateWindowsModeSubject = new BehaviorSubject<boolean>(false);
  private readonly isSplitAuditTrailEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_ImproveAuditTrailVisibility
  );
  private readonly shouldUseSplitAuditTrailLayout: Signal<boolean> = computed(() => this.isSplitAuditTrailEnabled());
  isSplitAuditTrailMode$: Observable<boolean> = toObservable(this.shouldUseSplitAuditTrailLayout);

  ngOnInit() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationSkipped && event.url == '/estimate-takeoff'),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        if (this.activeBottomPanel !== TakeoffBottomPanelType.AuditTrail) {
          this.setActiveBottomPanel(TakeoffBottomPanelType.AuditTrail);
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

  onTakeoffToolbarMenuClicked(panelType: TakeoffBottomPanelType) {
    this.setActiveBottomPanel(panelType);
  }

  onSelectItemIdFromAuditTrail(id: string | null | undefined) {
    // Only forward if id is a non-empty string
    if (typeof id === 'string' && id.trim().length > 0) {
      this.splitWindowDrawingFacade.selectAnnotationByEstimateLineItemId(id);
    }
  }

  private setActiveBottomPanel(panel: TakeoffBottomPanelType) {
    this.activeBottomPanel = panel;

    // If the panel being set is the audit trail, make sure to refresh it
    if (panel === TakeoffBottomPanelType.AuditTrail && this.takeoffContainer) {
      setTimeout(() => {
        this.takeoffContainer.refreshAuditTrail();
      }, 0);
    }
  }
}
