import { Component, OnDestroy, OnInit, ViewChild, Signal, computed, inject } from '@angular/core';
import { NavigationSkipped, Router } from '@angular/router';
import { CoreTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { SplitWindowDrawingFacade } from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { distinctUntilChanged, filter, takeUntil } from 'rxjs/operators';
import { AdaptiveLayoutTakeoffContainerComponent } from '../../components/adaptive-layout-takeoff-container/adaptive-layout-takeoff-container.component';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../takeoff-flags';
import { toObservable } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-estimate-takeoff',
  templateUrl: './estimate-takeoff.component.html',
  styleUrls: ['./estimate-takeoff.component.scss'],
  providers: [TakeoffPanelFacade],
  standalone: false
})
export class EstimateTakeoffComponent implements OnInit, OnDestroy {
  @ViewChild(AdaptiveLayoutTakeoffContainerComponent) takeoffContainer: AdaptiveLayoutTakeoffContainerComponent;

  isDestroyed$ = new Subject<void>();

  disableTakeoff = false;
  activeBottomPanel: TakeoffBottomPanelType = TakeoffBottomPanelType.AuditTrail;
  
  private readonly router = inject(Router);
  private readonly customItemTakeoffFacade = inject(CustomItemsTakeoffFacade);
  public readonly coreTakeoffFacade = inject(CoreTakeoffFacade);
  private readonly splitWindowDrawingFacade = inject(SplitWindowDrawingFacade);
  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  
  private separateWindowsModeSubject = new BehaviorSubject<boolean>(false);
  
  private readonly isSplitAuditTrailEnabled: Signal<boolean> = 
    this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_DEV_ImproveAuditTrailVisibility);
  
  private readonly shouldUseSplitAuditTrailLayout = computed(() => 
    this.isSplitAuditTrailEnabled()
  );
  
  isSplitAuditTrailMode$: Observable<boolean> = toObservable(this.shouldUseSplitAuditTrailLayout);

  private readonly navigationSubscription = this.router.events
    .pipe(
      filter((event) => event instanceof NavigationSkipped && event.url == '/estimate-takeoff'),
      takeUntil(this.isDestroyed$)
    )
    .subscribe(() => {
      if (this.activeBottomPanel !== TakeoffBottomPanelType.AuditTrail) {
        this.setActiveBottomPanel(TakeoffBottomPanelType.AuditTrail);
      }
    });
  
  private readonly windowDetachedSubscription = this.splitWindowDrawingFacade.isWindowDrawingDetached$
    .pipe(
      distinctUntilChanged(),
      takeUntil(this.isDestroyed$)
    )
    .subscribe(isDetached => {
      // Set the separate windows mode based on whether windows are separate or combined
      this.separateWindowsModeSubject.next(isDetached);
    });

  ngOnInit() {
    this.coreTakeoffFacade.takeoffStarted$.pipe(takeUntil(this.isDestroyed$)).subscribe((takeoff) => {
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

  private setActiveBottomPanel(panel: TakeoffBottomPanelType) {
    this.activeBottomPanel = panel;
    
    // If the panel being set is the audit trail, make sure to refresh it
    if (panel === TakeoffBottomPanelType.AuditTrail && this.takeoffContainer) {
      setTimeout(() => {
        this.takeoffContainer.refreshAuditTrail();
      }, 0);
    }
  }

  onSelectItemIdFromAuditTrail(id: string | null | undefined) {
    // Only forward if id is a non-empty string
    if (typeof id === 'string' && id.trim().length > 0) {
      this.splitWindowDrawingFacade.selectAnnotationByEstimateLineItemId(id);
    }
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
    this.isDestroyed$.complete();   
    this.navigationSubscription.unsubscribe();
    this.windowDetachedSubscription.unsubscribe();
  }
}
