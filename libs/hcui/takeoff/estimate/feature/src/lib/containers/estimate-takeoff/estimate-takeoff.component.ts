import { Component, OnDestroy, OnInit, ViewChild, Signal, computed } from '@angular/core';
import { NavigationSkipped, Router } from '@angular/router';
import { CoreTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { SplitWindowDrawingFacade } from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { BehaviorSubject, Observable, Subject, combineLatest } from 'rxjs';
import { distinctUntilChanged, filter, map, takeUntil, tap } from 'rxjs/operators';
import { AdaptiveTakeoffContainerComponent } from '../../components/adaptive-takeoff-container/adaptive-takeoff-container.component';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../takeoff-flags';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';

// Import the enum to use for view types
enum TakeoffViewType {
  Classic = 'classic',
  Split = 'split'
}

@Component({
  selector: 'mep-estimate-takeoff',
  templateUrl: './estimate-takeoff.component.html',
  styleUrls: ['./estimate-takeoff.component.scss'],
  providers: [TakeoffPanelFacade],
  standalone: false
})
export class EstimateTakeoffComponent implements OnInit, OnDestroy {
  @ViewChild(AdaptiveTakeoffContainerComponent) takeoffContainer: AdaptiveTakeoffContainerComponent;

  isDestroyed$ = new Subject<void>();

  disableTakeoff = false;
  activeBottomPanel: TakeoffBottomPanelType = TakeoffBottomPanelType.AuditTrail;
  
  // Flag that determines whether the application is in separate windows mode
  private separateWindowsModeSubject = new BehaviorSubject<boolean>(false);
  
  // Get the feature flag status as a signal
  private readonly isSplitAuditEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.MD_Split_Audit);
  
  // Convert separate windows mode to a signal
  private readonly separateWindowsMode = toSignal(this.separateWindowsModeSubject.asObservable(), { initialValue: false });
  
  // Computed signal that combines both conditions
  private readonly shouldUseSplitView = computed(() => 
    this.separateWindowsMode() && this.isSplitAuditEnabled()
  );
  
  // Convert the computed signal to an observable for backward compatibility
  isSplitWindowMode$: Observable<boolean> = toObservable(this.shouldUseSplitView);

  constructor(
    private router: Router,
    private customItemTakeoffFacade: CustomItemsTakeoffFacade,
    public coreTakeoffFacade: CoreTakeoffFacade,
    private splitWindowDrawingFacade: SplitWindowDrawingFacade,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationSkipped && event.url == '/estimate-takeoff'),
        takeUntil(this.isDestroyed$)
      )
      .subscribe(() => {
        if (this.activeBottomPanel !== TakeoffBottomPanelType.AuditTrail) {
          this.setActiveBottomPanel(TakeoffBottomPanelType.AuditTrail);
        }
      });
    
    // Listen for window combining/separating events to update the separate windows mode
    this.splitWindowDrawingFacade.isWindowDrawingDetached$
      .pipe(
        distinctUntilChanged(),
        takeUntil(this.isDestroyed$)
      )
      .subscribe(isDetached => {
        // Set the separate windows mode based on whether windows are separate or combined
        this.separateWindowsModeSubject.next(isDetached);
      });
  }

  ngOnInit() {
    this.coreTakeoffFacade.takeoffStarted$.pipe(takeUntil(this.isDestroyed$)).subscribe((takeoff) => {
      this.disableTakeoff = takeoff.isLinked;
    });
  }

  private setActiveBottomPanel(panel: TakeoffBottomPanelType) {
    // Set the active panel
    this.activeBottomPanel = panel;
    
    // If the panel being set is the audit trail, make sure to refresh it
    if (panel === TakeoffBottomPanelType.AuditTrail && this.takeoffContainer) {
      setTimeout(() => {
        this.takeoffContainer.refreshAuditTrail();
      }, 0);
    }
  }

  // Method to programmatically toggle separate windows mode for testing
  toggleSeparateWindowsMode(enable: boolean) {
    this.separateWindowsModeSubject.next(enable);
  }

  onReplacementSuccess() {
    this.customItemTakeoffFacade.loadCustomItems();
  }

  onTakeoffToolbarMenuClicked(panelType: TakeoffBottomPanelType) {
    this.setActiveBottomPanel(panelType);
  }

  onSelectItemIdFromAuditTrail(id: string) {
    // Forward the selected item ID to the split window drawing facade
    if (id) {
      this.splitWindowDrawingFacade.selectAnnotationByEstimateLineItemId(id);
    }
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
    this.isDestroyed$.complete();
  }
}
