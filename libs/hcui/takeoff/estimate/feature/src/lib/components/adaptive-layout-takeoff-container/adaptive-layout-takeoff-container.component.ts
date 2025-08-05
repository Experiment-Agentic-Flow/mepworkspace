import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  EventEmitter,
  inject,
  input,
  OnInit,
  Output,
  signal,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { TakeoffContainerType, TakeoffLayoutMode } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffContainersStorage, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { IOutputData } from 'angular-split';
import { TakeoffToolbarItemsService } from '../../services/takeoff-toolbar-items.service';
import { TakeoffAuditTrailComponent } from '../takeoff-audit-trail/takeoff-audit-trail.component';

const DEFAULT_AREA_SIZE = 50;
const DEFAULT_COLLAPSE_SIZE_PERCENT = 4.58; // 4.58% of the total height

@Component({
  selector: 'mep-adaptive-layout-takeoff-container',
  templateUrl: './adaptive-layout-takeoff-container.component.html',
  styleUrls: ['./adaptive-layout-takeoff-container.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdaptiveLayoutTakeoffContainerComponent implements OnInit, AfterViewInit {
  private readonly localStorageService = inject(LocalStorageService);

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
  private _splitConfig = signal<TakeoffContainersStorage>(null);
  collapsedSize = DEFAULT_COLLAPSE_SIZE_PERCENT;
  isTakeoffContainerCollapsed = signal<boolean | undefined>(undefined);

  get activeSearchContainer(): TakeoffContainerType {
    return this.mapToolbarOptionToContainerType(this.activeSearchToolbarItem);
  }

  private coreTakeoffFacade: CoreTakeoffFacade = inject(CoreTakeoffFacade);
  private takeoffToolbarItemsService = inject(TakeoffToolbarItemsService);
  private mepAuthenticationApi = inject(AuthenticateApi);
  private destroyRef = inject(DestroyRef);

  activeTakeoffLayoutMode: TakeoffLayoutMode = TakeoffLayoutMode.Standard;
  activeSearchToolbarItem: ToolbarOptions = ToolbarOptions.Favorites;

  readonly showHvacTakeoff = this.takeoffToolbarItemsService.showHvacTakeoff();
  readonly showAssembliesTakeoff = this.takeoffToolbarItemsService.showAssembliesTakeoff();
  readonly showEstimateAssembliesTakeoff = this.takeoffToolbarItemsService.showEstimateAssembliesTakeoff();
  readonly showRecommendedTakeoff = this.takeoffToolbarItemsService.showRecommendedTakeoff();
  readonly designationsEnabled = this.takeoffToolbarItemsService.designationsEnabled();

  canvasSize = computed(() => {
    console.log('Canvas size computed');
    return this._splitConfig().isContainerVisible && this._splitConfig().size !== undefined
      ? this._splitConfig().size
      : this.collapsedSize;
  });
  bottomPanelSize = computed(() => 100 - this.canvasSize());

  constructor() {
    this.takeoffContainersStorageKey = `takeoff-containers-user-state-${this.mepAuthenticationApi.userId()}`;
    const splitConfig: TakeoffContainersStorage = this.localStorageService.get(this.takeoffContainersStorageKey) || {
      isContainerVisible: true,
      size: DEFAULT_AREA_SIZE,
    };
    this._splitConfig.set(splitConfig);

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

    effect(() => {
      if (this.isTakeoffContainerCollapsed() === undefined) {
        return;
      }

      if (this.isTakeoffContainerCollapsed()) {
        this.collapseTakeoffArea();
      } else {
        this.expandTakeoffArea();
      }
      this.localStorageService.set(this.takeoffContainersStorageKey, this._splitConfig());
    });
  }

  ngAfterViewInit(): void {
    this.isTakeoffContainerCollapsed.set(!this._splitConfig().isContainerVisible);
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

  refreshAuditTrail(): void {
    if (this.activeTakeoffLayoutMode === TakeoffLayoutMode.SplitAuditTrail && this.splitViewAuditTrail) {
      this.splitViewAuditTrail.refreshAuditTrail();
    }
  }

  collapseTakeoffArea(): void {
    const toolbarElement = this.takeoffToolbarRef?.nativeElement as HTMLElement | undefined;
    const splitContainerElement = toolbarElement?.closest('.split-container') as HTMLElement | undefined;
    const percent = Math.min(
      100,
      Math.max(0, (toolbarElement.offsetHeight / splitContainerElement.offsetHeight) * 100)
    );
    this.collapsedSize = percent;

    this._splitConfig.update((current) => ({
      ...current,
      isContainerVisible: false,
    }));
    this.refreshAuditTrail();
  }

  expandTakeoffArea(): void {
    this._splitConfig.update((current) => ({
      ...current,
      isContainerVisible: true,
    }));
  }

  onDragEnd(e: IOutputData) {
    this._splitConfig.update((current) => ({
      ...current,
      size: (e.sizes[0] as number) || DEFAULT_AREA_SIZE,
    }));
    this.localStorageService.set(this.takeoffContainersStorageKey, this._splitConfig());
  }
}
