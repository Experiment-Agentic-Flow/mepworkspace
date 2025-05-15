import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, Signal, SimpleChanges, ViewChild } from '@angular/core';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TakeoffAuditTrailComponent } from '../takeoff-audit-trail/takeoff-audit-trail.component';
import { SplitComponent } from 'angular-split';

enum TakeoffViewType {
  Classic = 'classic',
  Split = 'split'
}

@Component({
  selector: 'mep-tabbed-takeoff-container',
  templateUrl: './tabbed-takeoff-container.component.html',
  styleUrls: ['./tabbed-takeoff-container.component.scss'],
  standalone: false
})
export class TabbedTakeoffContainerComponent implements OnInit, OnDestroy, OnChanges {
  @Input() activePanel: TakeoffBottomPanelType;
  @Input() isPanelOpen = true;
  @Input() isQuantityReadOnly: boolean;
  @Input() showNextButton = false;
  @Input() isAddTakeoffDisabled = false;
  @Input() allowCombinePrimaryDrawing = false;
  @Input() isTakeoffBottomPanelDisabled = false;
  @Input() hasGraphicalTakeoff = false;
  @Input() showHvacTakeoff$: Observable<boolean>;
  @Input() showAssembliesTakeoff$: Observable<boolean>;
  @Input() showEstimateAssembliesTakeoff$: Observable<boolean>;
  @Input() showRecommendedTakeoff$: Observable<boolean>;
  @Input() designationsEnabled: Signal<boolean>;
  @Input() isAutoFittingsEnabled$: Observable<boolean>;
  
  /** 
   * Flag indicating if the application is in separate windows mode.
   * When true, the split view tab is shown and can be selected.
   * This is based on the application configuration and not related to whether
   * windows are actually detached.
   */
  _isSplitWindowMode = false;
  @Input() 
  set isSplitWindowMode(value: boolean) {
    if (this._isSplitWindowMode !== value) {
      this._isSplitWindowMode = value;
    }
  }
  get isSplitWindowMode(): boolean {
    return this._isSplitWindowMode;
  }

  @Output() onTakeoffToolbarMenuClicked = new EventEmitter<TakeoffBottomPanelType>();
  @Output() selectItemIdFromAuditTrail = new EventEmitter<string>();

  @ViewChild('splitViewAuditTrail') splitViewAuditTrail: TakeoffAuditTrailComponent;
  @ViewChild('splitInstance') splitInstance: SplitComponent;

  activeViewType: TakeoffViewType = TakeoffViewType.Classic;
  activeSearchPanel: TakeoffBottomPanelType = TakeoffBottomPanelType.Library;

  // Splitter state properties
  isAuditTrailMaximized = false;
  originalSplitSizes: number[] = [50, 50];
  maximizedSplitSizes: number[] = [0, 100];

  // Expose enum to template
  viewTypes = TakeoffViewType;
  private destroy$ = new Subject<void>();
  
  constructor(private coreTakeoffFacade: CoreTakeoffFacade) {}

  ngOnInit() {
    // Listen for successful takeoff commits to refresh the audit trail
    this.coreTakeoffFacade.takeoffSuccess$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.refreshAuditTrail();
      });
  }

  ngOnChanges(changes: SimpleChanges) {
    // If isSplitWindowMode has changed
    if (changes.isSplitWindowMode) {
      const newValue = changes.isSplitWindowMode.currentValue;
      
      // If we're switching to split window mode, we might want to 
      // automatically switch to split view
      if (newValue === true && this.activeViewType === TakeoffViewType.Classic) {
        // Optional: Auto-switch to split view when separate windows mode is enabled
        // this.changeViewType(TakeoffViewType.Split);
      } 
      // If split mode was disabled and we're in split view, switch to classic view
      else if (newValue === false && this.activeViewType === TakeoffViewType.Split) {
        this.changeViewType(TakeoffViewType.Classic);
      }
    }

    // If activePanel changed to audit trail and we're in split view already,
    // ensure the audit trail in split view is refreshed
    if (changes.activePanel && 
        changes.activePanel.currentValue === TakeoffBottomPanelType.AuditTrail && 
        this.activeViewType === TakeoffViewType.Split) {
      setTimeout(() => this.refreshAuditTrail(), 0);
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSelectItemId(id: string) {
    this.selectItemIdFromAuditTrail.emit(id);
  }

  onClassicToolbarItemChange(toolbarItem: ToolbarOptions) {
    // Preserve the active view type when changing panels
    const panelType = this.mapToolbarOptionToPanelType(toolbarItem);
    
    // If selecting audit trail panel, don't change the view type
    this.onTakeoffToolbarMenuClicked.emit(panelType);
  }

  onSplitViewSearchItemChange(toolbarItem: ToolbarOptions) {
    this.activeSearchPanel = this.mapToolbarOptionToPanelType(toolbarItem);
  }

  mapToolbarOptionToPanelType(toolbarItem: ToolbarOptions): TakeoffBottomPanelType {
    switch (toolbarItem) {
      case ToolbarOptions.Favorites:
        return TakeoffBottomPanelType.Favorites;
      case ToolbarOptions.AuditTrail:
        return TakeoffBottomPanelType.AuditTrail;
      case ToolbarOptions.CustomItem:
        return TakeoffBottomPanelType.CustomItem;
      case ToolbarOptions.Search:
        return TakeoffBottomPanelType.Library;
      case ToolbarOptions.Assemblies:
        return TakeoffBottomPanelType.Assemblies;
      case ToolbarOptions.EstimateAssemblies:
        return TakeoffBottomPanelType.EstimateAssemblies;
      case ToolbarOptions.HVAC:
        return TakeoffBottomPanelType.HVAC;
      case ToolbarOptions.Recommended:
        return TakeoffBottomPanelType.Recommended;
      case ToolbarOptions.Designations:
        return TakeoffBottomPanelType.Designations;
      default:
        return TakeoffBottomPanelType.Library;
    }
  }

  /**
   * Change the active view type between Classic and Split
   * The Split view is only available when in separate windows mode (isSplitWindowMode=true)
   */
  changeViewType(viewType: TakeoffViewType) {
    // Prevent changing to split view when not in separate windows mode
    if (viewType === TakeoffViewType.Split && !this.isSplitWindowMode) {
      return;
    }
    
    this.activeViewType = viewType;
    
    // Reset maximized state when changing view type
    this.isAuditTrailMaximized = false;
    
    // If switching to split view, ensure the split sizes are initialized correctly
    if (viewType === TakeoffViewType.Split && this.splitInstance) {
      setTimeout(() => {
        this.splitInstance.setVisibleAreaSizes(this.originalSplitSizes);
      }, 0);
    }
  }

  /**
   * Refreshes the audit trail component in both classic and split views
   */
  refreshAuditTrail() {
    // In split view, refresh the split view audit trail component
    if (this.activeViewType === TakeoffViewType.Split && this.splitViewAuditTrail) {
      this.splitViewAuditTrail.refreshAuditTrail();
    }
    
    // In classic view, refresh if audit trail is active
    if (this.activeViewType === TakeoffViewType.Classic && 
        this.activePanel === TakeoffBottomPanelType.AuditTrail) {
      // Find the audit trail component in the classic view and refresh it
      // This might need to be implemented differently depending on how the audit trail
      // component is accessed in classic view
      
      // For now, just trigger a data refresh event if needed
      // If there's a method to directly refresh the audit trail in classic view, call it here
    }
  }

  // Store original sizes when drag ends to have the correct restore point
  onDragEnd(sizes: number[]) {
    // Only store if not currently maximized to avoid storing the maximized state
    if (!this.isAuditTrailMaximized) {
      this.originalSplitSizes = [...sizes];
    }
  }

  // Toggle between maximized and original state
  toggleAuditTrailMaximize() {
    this.isAuditTrailMaximized = !this.isAuditTrailMaximized;
    
    if (this.splitInstance) {
      if (this.isAuditTrailMaximized) {
        // Maximize the audit trail panel
        this.splitInstance.setVisibleAreaSizes(this.maximizedSplitSizes);
      } else {
        // Restore to the original sizes
        this.splitInstance.setVisibleAreaSizes(this.originalSplitSizes);
      }
    }
  }

  // Handle double-click on gutter
  onGutterDblClick() {
    this.toggleAuditTrailMaximize();
  }

  get takeoffBottomPanelType() {
    return TakeoffBottomPanelType;
  }
} 