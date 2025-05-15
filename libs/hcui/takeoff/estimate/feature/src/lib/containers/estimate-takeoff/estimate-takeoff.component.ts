import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { NavigationSkipped, Router } from '@angular/router';
import { CoreTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { SplitWindowDrawingFacade } from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { distinctUntilChanged, filter, map, takeUntil, tap } from 'rxjs/operators';
import { TabbedTakeoffContainerComponent } from '../../components/tabbed-takeoff-container/tabbed-takeoff-container.component';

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
  @ViewChild(TabbedTakeoffContainerComponent) takeoffContainer: TabbedTakeoffContainerComponent;

  isDestroyed$ = new Subject<void>();

  disableTakeoff = false;
  activeBottomPanel: TakeoffBottomPanelType = TakeoffBottomPanelType.AuditTrail;
  
  // Flag that determines whether the application is in separate windows mode
  // Default to true since we always want the split view unless explicitly in combined mode
  private separateWindowsModeSubject = new BehaviorSubject<boolean>(true);
  isSplitWindowMode$: Observable<boolean> = this.separateWindowsModeSubject.asObservable();

  constructor(
    private router: Router,
    private customItemTakeoffFacade: CustomItemsTakeoffFacade,
    public coreTakeoffFacade: CoreTakeoffFacade,
    private splitWindowDrawingFacade: SplitWindowDrawingFacade
  ) {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationSkipped && event.url == '/estimate-takeoff'),
        takeUntil(this.isDestroyed$)
      )
      .subscribe(() => {
        if (this.takeoffContainer?.activeViewType === TakeoffViewType.Classic && 
            this.takeoffContainer?.activePanel !== TakeoffBottomPanelType.AuditTrail) {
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
        // Note: This is different from isWindowDrawingDetached
        // We might need to adjust this logic based on user settings or other application state
        this.separateWindowsModeSubject.next(true); // Always enable split view for now
      });
  }

  ngOnInit() {
    this.coreTakeoffFacade.takeoffStarted$.pipe(takeUntil(this.isDestroyed$)).subscribe((takeoff) => {
      this.disableTakeoff = takeoff.isLinked;
    });
    
    // Switch to split view automatically when in separate windows mode
    this.isSplitWindowMode$.pipe(
      distinctUntilChanged(),
      filter(isSplitMode => isSplitMode === true),
      takeUntil(this.isDestroyed$)
    ).subscribe(() => {
      if (this.takeoffContainer && this.takeoffContainer.activeViewType !== TakeoffViewType.Split) {
        setTimeout(() => {
          this.takeoffContainer.changeViewType(TakeoffViewType.Split);
        }, 0);
      }
    });
  }

  private setActiveBottomPanel(panel: TakeoffBottomPanelType) {
    // Set the active panel but don't change the view type
    this.activeBottomPanel = panel;
    
    // Make sure Split view is preserved when in separate windows mode
    if (this.takeoffContainer && 
        this.takeoffContainer.isSplitWindowMode && 
        this.takeoffContainer.activeViewType === TakeoffViewType.Split) {
      // Ensure we refresh the audit trail if that's the panel being shown
      if (panel === TakeoffBottomPanelType.AuditTrail) {
        setTimeout(() => {
          this.takeoffContainer.refreshAuditTrail();
        }, 0);
      }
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
