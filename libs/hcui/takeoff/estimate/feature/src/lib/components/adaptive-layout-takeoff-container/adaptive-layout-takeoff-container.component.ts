import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
  ViewChild,
  DestroyRef,
  effect,
  ElementRef,
} from '@angular/core';
import { TakeoffBottomPanelType, TakeoffLayoutMode } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TakeoffAuditTrailComponent } from '../takeoff-audit-trail/takeoff-audit-trail.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TakeoffToolbarItemsService } from '../../services/takeoff-toolbar-items.service';

@Component({
  selector: 'mep-adaptive-layout-takeoff-container',
  templateUrl: './adaptive-layout-takeoff-container.component.html',
  styleUrls: ['./adaptive-layout-takeoff-container.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdaptiveLayoutTakeoffContainerComponent implements OnInit {
  @Input() activePanel: TakeoffBottomPanelType;
  @Input() isPanelOpen = true;
  @Input() isQuantityReadOnly: boolean;
  @Input() showNextButton = false;
  @Input() isAddTakeoffDisabled = false;
  @Input() allowCombinePrimaryDrawing = false;
  @Input() isTakeoffBottomPanelDisabled = false;
  @Input() hasGraphicalTakeoff = false;
  @Input() isAutoFittingsEnabled: boolean;
  showExpandCollapseButton = true;
  isAreaCollapsed: boolean = false;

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
  @ViewChild('mepTakeoffToolbar', { read: ElementRef }) mepTakeoffToolbarRef: ElementRef;

  takeoffLayoutModes = TakeoffLayoutMode;
  gutterSize: number = 20;
  ToolbarOptions = ToolbarOptions;

  static readonly TAKEOFF_CONTAINERS_AREA_INDEX = 0;
  static readonly AUDIT_TRAIL_AREA_INDEX = 1;
  static readonly MAX_AREA_SIZE = 100;
  static readonly MIN_AREA_SIZE = 0;
  splitConfig = {
    areas: [
      { size: 50, sizeBeforeCollapse: 50 }, // Takeoff containers area
      { size: 50, sizeBeforeCollapse: 50 }, // Audit trail area
    ],
  };

  get activeSearchPanel(): TakeoffBottomPanelType {
    return this.mapToolbarOptionToPanelType(this.activeSearchToolbarItem);
  }
  get takeoffBottomPanelType() {
    return TakeoffBottomPanelType;
  }

  private coreTakeoffFacade: CoreTakeoffFacade = inject(CoreTakeoffFacade);
  private takeoffToolbarItemsService = inject(TakeoffToolbarItemsService);
  private destroyRef = inject(DestroyRef);
  private _isSplitAuditTrailMode = false;

  activeTakeoffLayoutMode: TakeoffLayoutMode = TakeoffLayoutMode.Standard;
  activeSearchToolbarItem: ToolbarOptions = ToolbarOptions.Favorites;

  readonly showHvacTakeoff = this.takeoffToolbarItemsService.showHvacTakeoff();
  readonly showAssembliesTakeoff = this.takeoffToolbarItemsService.showAssembliesTakeoff();
  readonly showEstimateAssembliesTakeoff = this.takeoffToolbarItemsService.showEstimateAssembliesTakeoff();
  readonly showRecommendedTakeoff = this.takeoffToolbarItemsService.showRecommendedTakeoff();
  readonly designationsEnabled = this.takeoffToolbarItemsService.designationsEnabled();

  constructor() {
    effect(() => {
      if (
        this.activePanel === TakeoffBottomPanelType.AuditTrail &&
        this.activeTakeoffLayoutMode === TakeoffLayoutMode.SplitAuditTrail
      ) {
        queueMicrotask(() => this.refreshAuditTrail());
      }
    });
  }

  ngOnInit(): void {
    this.coreTakeoffFacade.takeoffSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.refreshAuditTrail();
    });

    this.updateTakeoffLayoutMode();
  }

  private updateTakeoffLayoutMode(): void {
    const takeoffLayoutMode = this.isSplitAuditTrailMode
      ? TakeoffLayoutMode.SplitAuditTrail
      : TakeoffLayoutMode.Standard;
    this.setActiveTakeoffLayoutMode(takeoffLayoutMode);
  }

  private setActiveTakeoffLayoutMode(takeoffLayoutMode: TakeoffLayoutMode): void {
    this.activeTakeoffLayoutMode = takeoffLayoutMode;

    if (takeoffLayoutMode === TakeoffLayoutMode.SplitAuditTrail) {
      this.activeSearchToolbarItem = ToolbarOptions.Favorites;
    }
  }

  onSelectItemId(id: string): void {
    this.selectItemIdFromAuditTrail.emit(id);
  }

  onStandardToolbarItemChange(toolbarItem: ToolbarOptions): void {
    const panelType = this.mapToolbarOptionToPanelType(toolbarItem);
    this.takeoffToolbarMenuClicked.emit(panelType);
  }

  onSplitViewSearchItemChange(toolbarItem: ToolbarOptions): void {
    this.activeSearchToolbarItem = toolbarItem;
    this.takeoffToolbarMenuClicked.emit(this.activeSearchPanel);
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

  refreshAuditTrail(): void {
    if (this.activeTakeoffLayoutMode === TakeoffLayoutMode.SplitAuditTrail && this.splitViewAuditTrail) {
      this.splitViewAuditTrail.refreshAuditTrail();
    }
  }

  collapseArea() {
    this.isAreaCollapsed = true;
    // Collapse takeoff containers area to exactly the toolbar height in percent of the split container
    const toolbarElement = this.mepTakeoffToolbarRef?.nativeElement as HTMLElement;
    const splitContainerElement = toolbarElement?.closest('.split-container') as HTMLElement;
    if (toolbarElement && splitContainerElement) {
      const toolbarHeight = toolbarElement.offsetHeight;
      const splitContainerHeight = splitContainerElement.offsetHeight;
      const mainAreaPercent = Math.min(100, Math.max(0, (toolbarHeight / splitContainerHeight) * 100));
      this.splitConfig.areas[AdaptiveLayoutTakeoffContainerComponent.TAKEOFF_CONTAINERS_AREA_INDEX].size =
        mainAreaPercent;
      this.splitConfig.areas[AdaptiveLayoutTakeoffContainerComponent.AUDIT_TRAIL_AREA_INDEX].size =
        100 - mainAreaPercent;
    } else {
      // Fallback: small minimum
      const MIN_VISIBLE_PERCENT = 5;
      this.splitConfig.areas[AdaptiveLayoutTakeoffContainerComponent.TAKEOFF_CONTAINERS_AREA_INDEX].size =
        MIN_VISIBLE_PERCENT;
      this.splitConfig.areas[AdaptiveLayoutTakeoffContainerComponent.AUDIT_TRAIL_AREA_INDEX].size =
        100 - MIN_VISIBLE_PERCENT;
    }
  }

  expandArea() {
    this.isAreaCollapsed = false;
    this.splitConfig.areas.forEach((area, idx) => {
      area.size = area.sizeBeforeCollapse ?? 50;
    });
  }

  onIsAreaCollapsedChanged(isCollapsed: boolean): void {
    if (isCollapsed) {
      this.collapseArea();
    } else {
      this.expandArea();
    }
  }
}
