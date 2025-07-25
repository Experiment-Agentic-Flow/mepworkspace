import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  inject,
  OnInit,
  Output,
  ViewChild,
  DestroyRef,
  effect,
  ElementRef,
  input,
} from '@angular/core';
import { TakeoffContainerType, TakeoffLayoutMode } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TakeoffAuditTrailComponent } from '../takeoff-audit-trail/takeoff-audit-trail.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TakeoffToolbarItemsService } from '../../services/takeoff-toolbar-items.service';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';

const TAKEOFF_CONTAINERS_STORAGE_KEY = 'takeoffItemsContainersStorageKey';

const DEFAULT_AREA_SIZE = 50;
const MIN_AREA_SIZE = 5;

export type TakeoffContainersStorage = {
  isContainerVisible: boolean;
  size: number;
  collapsedSize: number;
};

@Component({
  selector: 'mep-adaptive-layout-takeoff-container',
  templateUrl: './adaptive-layout-takeoff-container.component.html',
  styleUrls: ['./adaptive-layout-takeoff-container.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdaptiveLayoutTakeoffContainerComponent implements OnInit {
private readonly localStorageService = inject(LocalStorageService);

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
  @ViewChild('mepTakeoffToolbar', { read: ElementRef }) mepTakeoffToolbarRef: ElementRef;

  takeoffLayoutModes = TakeoffLayoutMode;
  ToolbarOptions = ToolbarOptions;
  splitConfig: TakeoffContainersStorage = this.localStorageService.get(TAKEOFF_CONTAINERS_STORAGE_KEY) || {
    isContainerVisible: true,
    size: DEFAULT_AREA_SIZE,
    collapsedSize: MIN_AREA_SIZE
  };

  get activeSearchContainer(): TakeoffContainerType {
    return this.mapToolbarOptionToContainerType(this.activeSearchToolbarItem);
  }

  private coreTakeoffFacade: CoreTakeoffFacade = inject(CoreTakeoffFacade);
  private takeoffToolbarItemsService = inject(TakeoffToolbarItemsService);
  private destroyRef = inject(DestroyRef);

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
        this.activeContainer() === TakeoffContainerType.AuditTrail &&
        this.activeTakeoffLayoutMode === TakeoffLayoutMode.SplitAuditTrail
      ) {
        queueMicrotask(() => this.refreshAuditTrail());
      }
    });

    effect(() => {
      // This will run only when isSplitAuditTrailMode() changes
      this.isSplitAuditTrailMode();
      this.updateTakeoffLayoutMode();
    });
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

  refreshAuditTrail(): void {
    if (this.activeTakeoffLayoutMode === TakeoffLayoutMode.SplitAuditTrail && this.splitViewAuditTrail) {
      this.splitViewAuditTrail.refreshAuditTrail();
    }
  }

  collapseArea(): void {
    // Collapse takeoff containers area to the toolbar height (as % of split container), fallback to minimum if not available
    const toolbarElement = this.mepTakeoffToolbarRef?.nativeElement as HTMLElement | undefined;
    const splitContainerElement = toolbarElement?.closest('.split-container') as HTMLElement | undefined;

    this.splitConfig.isContainerVisible = false;

    if (toolbarElement && splitContainerElement) {
      const percent = Math.min(
        100,
        Math.max(0, (toolbarElement.offsetHeight / splitContainerElement.offsetHeight) * 100)
      );
      this.splitConfig.collapsedSize = percent;
    } else {
      this.splitConfig.collapsedSize = MIN_AREA_SIZE;
    }
  }

  expandArea(): void {
    this.splitConfig.isContainerVisible = true;
  }

  onIsAreaCollapsedChanged(isCollapsed: boolean): void {
    if (isCollapsed) {
      this.collapseArea();
    } else {
      this.expandArea();
    }
    this.localStorageService.set(TAKEOFF_CONTAINERS_STORAGE_KEY, this.splitConfig);
  }

  onDragEnd(e: { sizes: number[] }) {
    this.splitConfig.isContainerVisible = true;
    this.splitConfig.size = e.sizes[0];
    this.localStorageService.set(TAKEOFF_CONTAINERS_STORAGE_KEY, this.splitConfig);
  }
}
