import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  EventEmitter,
  inject,
  input,
  OnDestroy,
  OnInit,
  Output,
  signal,
  ViewChild
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { GridRefreshService } from '@hcworkspace/hcui/takeoff/core/feature';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { TakeoffContainerType, TakeoffLayoutMode } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffContainersStorage, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { TakeoffToolbarItemsService } from '../../services/takeoff-toolbar-items.service';
import { TakeoffAuditTrailComponent } from '../takeoff-audit-trail/takeoff-audit-trail.component';

@Component({
  selector: 'mep-adaptive-layout-takeoff-container',
  templateUrl: './adaptive-layout-takeoff-container.component.html',
  styleUrls: ['./adaptive-layout-takeoff-container.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdaptiveLayoutTakeoffContainerComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly localStorageService = inject(LocalStorageService);

  readonly DEFAULT_AREA_SIZE = 500;
  readonly MIN_TAKEOFF_AREA_SIZE = 113; // Minimum takeoff area size in pixels
  readonly BREADCRUMB_HEIGHT = 36; // Height of the breadcrumb component in pixels
  readonly MIN_AUDIT_TRAIL_SIZE = 0.1; // Minimum audit trail size in pixels

  // Note: The type mismatch warning in HTML between TakeoffContainerType and ToolbarOptions
  // is intentionally not addressed as this relates to legacy layout mode scheduled for removal.
  activeContainer = input<TakeoffContainerType>();
  isPanelOpen = input<boolean>(true);
  isQuantityReadOnly = input<boolean>(false);
  showNextButton = input<boolean>(false);
  isAddTakeoffDisabled = input<boolean>(false);
  allowCombinePrimaryDrawing = input<boolean>(false);
  isTakeoffBottomPanelDisabled = input<boolean>(false);
  hasGraphicalTakeoff = input<boolean>(false);
  showExpandCollapseButton = input<boolean>(true);
  isSplitAuditTrailMode = input<boolean>(false);

  @Output() takeoffToolbarMenuClicked = new EventEmitter<TakeoffContainerType>();
  @Output() selectItemIdFromAuditTrail = new EventEmitter<string>();

  @ViewChild('splitViewAuditTrail') splitViewAuditTrail: TakeoffAuditTrailComponent;
  @ViewChild('takeoffToolbar', { read: ElementRef }) takeoffToolbarRef: ElementRef;
  takeoffContainersStorageKey = '';
  takeoffLayoutModes = TakeoffLayoutMode;
  ToolbarOptions = ToolbarOptions;
  private splitConfig: TakeoffContainersStorage;
  isTakeoffContainerCollapsed = signal<boolean | undefined>(undefined);
  takeoffAreaSize: number;
  auditTrailSize: number;

  get activeSearchContainer(): TakeoffContainerType {
    return this.mapToolbarOptionToContainerType(this.activeSearchToolbarItem);
  }

  get maxAuditTrailSize(): number {
    // Maximum size is window height minus minimum canvas size
    return window.innerHeight - this.MIN_TAKEOFF_AREA_SIZE - this.BREADCRUMB_HEIGHT;
  }

  private coreTakeoffFacade: CoreTakeoffFacade = inject(CoreTakeoffFacade);
  private takeoffToolbarItemsService = inject(TakeoffToolbarItemsService);
  private mepAuthenticationApi = inject(AuthenticateApi);
  private destroyRef = inject(DestroyRef);
  private gridRefreshService = inject(GridRefreshService);

  activeTakeoffLayoutMode: TakeoffLayoutMode = TakeoffLayoutMode.Standard;
  activeSearchToolbarItem: ToolbarOptions = ToolbarOptions.Favorites;

  readonly showHvacTakeoff = this.takeoffToolbarItemsService.showHvacTakeoff();
  readonly showAssembliesTakeoff = this.takeoffToolbarItemsService.showAssembliesTakeoff();
  readonly showEstimateAssembliesTakeoff = this.takeoffToolbarItemsService.showEstimateAssembliesTakeoff();
  readonly showRecommendedTakeoff = this.takeoffToolbarItemsService.showRecommendedTakeoff();
  readonly designationsEnabled = this.takeoffToolbarItemsService.designationsEnabled();

  constructor() {
    this.takeoffContainersStorageKey = `takeoff-containers-user-state-${this.mepAuthenticationApi.userId()}`;
    this.splitConfig = this.localStorageService.get(this.takeoffContainersStorageKey) || {
      isContainerVisible: true,
      size: this.DEFAULT_AREA_SIZE,
    };

    // Handle window resize to adjust the split sizes
    window.addEventListener('resize', this.handleWindowResize.bind(this));

    effect(() => {
      // This will run only when isSplitAuditTrailMode() changes
      this.isSplitAuditTrailMode();
      this.updateTakeoffLayoutMode();
    });

    effect(() => {
      if (this.isTakeoffContainerCollapsed() === undefined) {
        return;
      }

      if (this.isTakeoffContainerCollapsed()) {
        this.collapseTakeoffArea();
      } else {
        this.expandTakeoffArea();
      }
    });
  }

  ngAfterViewInit(): void {
    this.isTakeoffContainerCollapsed.set(!this.splitConfig.isContainerVisible);
  }

  ngOnInit(): void {
    this.coreTakeoffFacade.takeoffSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.refreshAuditTrail();
    });
  }

  private updateTakeoffLayoutMode(): void {
    const takeoffLayoutMode = this.isSplitAuditTrailMode()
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
    const containerType = this.mapToolbarOptionToContainerType(toolbarItem);
    this.takeoffToolbarMenuClicked.emit(containerType);
  }

  onSplitViewSearchItemChange(toolbarItem: ToolbarOptions): void {
    this.activeSearchToolbarItem = toolbarItem;
    if (this.isTakeoffContainerCollapsed()) {
      this.isTakeoffContainerCollapsed.set(false);
    }
    this.takeoffToolbarMenuClicked.emit(this.activeSearchContainer);
  }

  mapToolbarOptionToContainerType(toolbarItem: ToolbarOptions): TakeoffContainerType {
    switch (toolbarItem) {
      case ToolbarOptions.Favorites:
        return TakeoffContainerType.Favorites;
      case ToolbarOptions.AuditTrail:
        return TakeoffContainerType.AuditTrail;
      case ToolbarOptions.CustomItem:
        return TakeoffContainerType.CustomItem;
      case ToolbarOptions.Search:
        return TakeoffContainerType.Library;
      case ToolbarOptions.Assemblies:
        return TakeoffContainerType.Assemblies;
      case ToolbarOptions.EstimateAssemblies:
        return TakeoffContainerType.EstimateAssemblies;
      case ToolbarOptions.HVAC:
        return TakeoffContainerType.HVAC;
      case ToolbarOptions.Recommended:
        return TakeoffContainerType.Recommended;
      case ToolbarOptions.Designations:
        return TakeoffContainerType.Designations;
      default:
        return TakeoffContainerType.Library;
    }
  }

  private refreshAuditTrail(): void {
    if (this.activeTakeoffLayoutMode === TakeoffLayoutMode.SplitAuditTrail && this.splitViewAuditTrail) {
      this.splitViewAuditTrail.refreshAuditTrail();
    }
  }

  collapseTakeoffArea(): void {
    this.takeoffAreaSize = this.MIN_TAKEOFF_AREA_SIZE;
    this.auditTrailSize = this.maxAuditTrailSize;

    this.splitConfig.isContainerVisible = false;
    this.localStorageService.set(this.takeoffContainersStorageKey, this.splitConfig);
    this.refreshGridWithoutDataReload();
  }

  expandTakeoffArea(): void {
    this.applyLatestSplitSize();
    this.splitConfig.isContainerVisible = true;
    this.localStorageService.set(this.takeoffContainersStorageKey, this.splitConfig);
  }

  private applyLatestSplitSize() {
    // Get available height of the container
    const availableHeight = window.innerHeight - this.BREADCRUMB_HEIGHT; // Subtract the breadcrumb height

    // If we have a saved size, use it, otherwise use default
    let bottomPanelSize = this.splitConfig?.size
      ? this.splitConfig.size
      : this.DEFAULT_AREA_SIZE;

    // Ensure bottom panel doesn't exceed maximum size (window height minus minimum canvas size)
    const maxBottomSize = this.maxAuditTrailSize;
    if (bottomPanelSize > maxBottomSize) {
      bottomPanelSize = maxBottomSize;
      // Update the stored config with the adjusted size
      this.splitConfig.size = bottomPanelSize;
      this.localStorageService.set(this.takeoffContainersStorageKey, this.splitConfig);
    }

    // Calculate canvas size as available height minus bottom panel size
    this.takeoffAreaSize = availableHeight - bottomPanelSize;
    this.auditTrailSize = bottomPanelSize;
  }

  onDragEnd(e: { sizes: number[] }) {
    const auditTrailSize = e.sizes[1];
    const isCollapsed = auditTrailSize === this.maxAuditTrailSize;
    this.splitConfig.isContainerVisible = !isCollapsed;

    if(!isCollapsed) {
      this.splitConfig.size = Math.min(auditTrailSize, this.maxAuditTrailSize);
    }
    this.localStorageService.set(this.takeoffContainersStorageKey, this.splitConfig);
    this.isTakeoffContainerCollapsed.set(!this.splitConfig.isContainerVisible);

    this.refreshGridWithoutDataReload();
  }

  private refreshGridWithoutDataReload(): void {
    if (this.activeTakeoffLayoutMode === TakeoffLayoutMode.SplitAuditTrail) {
      this.gridRefreshService.triggerGridRefreshWithoutDataReload();
    }
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.handleWindowResize.bind(this));
  }

  private handleWindowResize(): void {
    if (this.isTakeoffContainerCollapsed && this.splitConfig.isContainerVisible) {
      this.applyLatestSplitSize();
    }
  }
}
