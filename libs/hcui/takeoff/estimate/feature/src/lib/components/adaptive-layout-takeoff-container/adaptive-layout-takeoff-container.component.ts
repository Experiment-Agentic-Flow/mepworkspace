import { Component, EventEmitter, inject, Input, OnChanges, OnDestroy, OnInit, Output, Signal, SimpleChanges, ViewChild } from '@angular/core';
import { TakeoffBottomPanelType, TakeoffLayoutMode } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TakeoffAuditTrailComponent } from '../takeoff-audit-trail/takeoff-audit-trail.component';
import { SplitComponent } from 'angular-split';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-adaptive-layout-takeoff-container',
  templateUrl: './adaptive-layout-takeoff-container.component.html',
  styleUrls: ['./adaptive-layout-takeoff-container.component.scss'],
  standalone: false
})
export class AdaptiveLayoutTakeoffContainerComponent implements OnInit, OnChanges {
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
  
  private coreTakeoffFacade: CoreTakeoffFacade = inject(CoreTakeoffFacade);
  
  // Flag true if the application is in separate audit trail mode, otherwise false.
  _isSplitAuditTrailMode = false;
  @Input() 
  set isSplitAuditTrailMode(value: boolean) {
    if (this._isSplitAuditTrailMode !== value) {
      this._isSplitAuditTrailMode = value;
      // Automatically update takeoff layout mode based on split audit trail mode
      this.updateTakeoffLayoutMode();
    }
  }
  get isSplitAuditTrailMode(): boolean {
    return this._isSplitAuditTrailMode;
  }

  @Output() takeoffToolbarMenuClicked = new EventEmitter<TakeoffBottomPanelType>();
  @Output() selectItemIdFromAuditTrail = new EventEmitter<string>();

  @ViewChild('splitViewAuditTrail') splitViewAuditTrail: TakeoffAuditTrailComponent;
  @ViewChild('splitInstance') splitInstance: SplitComponent;

  activeTakeoffLayoutMode: TakeoffLayoutMode = TakeoffLayoutMode.Standard;
  activeSearchPanel: TakeoffBottomPanelType = TakeoffBottomPanelType.Library;

  // Splitter state properties
  isAuditTrailMaximized = false;
  originalSplitSizes: number[] = [50, 50];
  maximizedSplitSizes: number[] = [0, 100];

  // Expose TakeoffLayoutMode enum to template
  takeoffLayoutModes = TakeoffLayoutMode;
  
  constructor() {}

  ngOnInit() {
    this.coreTakeoffFacade.takeoffSuccess$
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.refreshAuditTrail();
      });
    
    this.updateTakeoffLayoutMode();
  }

  ngOnChanges(changes: SimpleChanges) {
     if (changes.activePanel && 
        changes.activePanel.currentValue === TakeoffBottomPanelType.AuditTrail && 
        this.activeTakeoffLayoutMode === TakeoffLayoutMode.SplitAuditTrail) {
      setTimeout(() => this.refreshAuditTrail(), 0);
    }
  }

  private updateTakeoffLayoutMode() {
    const takeoffLayoutMode = this.isSplitAuditTrailMode ? TakeoffLayoutMode.SplitAuditTrail : TakeoffLayoutMode.Standard;
    this.setActiveTakeoffLayoutMode(takeoffLayoutMode);
  }

  private setActiveTakeoffLayoutMode(takeoffLayoutMode: TakeoffLayoutMode) {
    this.activeTakeoffLayoutMode = takeoffLayoutMode;
    
    // Reset maximized state when changing layout mode
    this.isAuditTrailMaximized = false;
    
    // If audit trail split, ensure the split sizes are initialized correctly
    if (takeoffLayoutMode === TakeoffLayoutMode.SplitAuditTrail&& this.splitInstance) {
      setTimeout(() => {
        this.splitInstance.setVisibleAreaSizes(this.originalSplitSizes);
      }, 0);
    }
  }

  onSelectItemId(id: string) {
    this.selectItemIdFromAuditTrail.emit(id);
  }

  onClassicToolbarItemChange(toolbarItem: ToolbarOptions) {
    // Preserve the active view type when changing panels
    const panelType = this.mapToolbarOptionToPanelType(toolbarItem);
    
    // If selecting audit trail panel, don't change the view type
    this.takeoffToolbarMenuClicked.emit(panelType);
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

  refreshAuditTrail() {
    if (this.activeTakeoffLayoutMode === TakeoffLayoutMode.SplitAuditTrail && this.splitViewAuditTrail) {
      this.splitViewAuditTrail.refreshAuditTrail();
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
