import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  EventEmitter,
  inject,
  input,
  OnInit,
  Output,
  signal,
  ViewChild
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, debounceTime } from 'rxjs';
import { IOutputData } from 'angular-split';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { GridRefreshService } from '@hcworkspace/hcui/takeoff/core/feature';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { TakeoffContainerType } from '@hcworkspace/takeoff/estimate/model';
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
export class AdaptiveLayoutTakeoffContainerComponent implements OnInit, AfterViewInit {
  private readonly localStorageService = inject(LocalStorageService);

  readonly DEFAULT_AREA_SIZE = 500; // kept for reference; new default is DEFAULT_AUDIT_TRAIL_PERCENT
  readonly DEFAULT_AUDIT_TRAIL_PERCENT = 65; // default audit trail share as percent (0–100)
  readonly MIN_TAKEOFF_AREA_SIZE = 113; // Minimum takeoff area size in pixels
  readonly BREADCRUMB_HEIGHT = 36; // Height of the breadcrumb component in pixels
  readonly MIN_AUDIT_TRAIL_SIZE = 0.1; // Minimum audit trail size as percent (0.1%)

  activeContainer = input<TakeoffContainerType>();
  isPanelOpen = input<boolean>(true);
  isQuantityReadOnly = input<boolean>(false);
  showNextButton = input<boolean>(false);
  isAddTakeoffDisabled = input<boolean>(false);
  allowCombinePrimaryDrawing = input<boolean>(false);
  isTakeoffBottomPanelDisabled = input<boolean>(false);
  hasGraphicalTakeoff = input<boolean>(false);

  @Output() takeoffToolbarMenuClicked = new EventEmitter<TakeoffContainerType>();
  @Output() selectItemIdFromAuditTrail = new EventEmitter<string>();

  @ViewChild('splitViewAuditTrail') splitViewAuditTrail: TakeoffAuditTrailComponent;
  @ViewChild('takeoffToolbar', { read: ElementRef }) takeoffToolbarRef: ElementRef;
  takeoffContainersStorageKey = '';
  ToolbarOptions = ToolbarOptions;
  private splitConfig: TakeoffContainersStorage;
  isTakeoffContainerCollapsed = signal<boolean | undefined>(undefined);
  // Percent-based split: immune to browser zoom because ratios are container-relative.
  takeoffAreaPercent = 0;
  auditTrailPercent = 0;

  get activeSearchContainer(): TakeoffContainerType {
    return this.mapToolbarOptionToContainerType(this.activeSearchToolbarItem);
  }

  get maxAuditTrailPercent(): number {
    const availableHeight = window.innerHeight - this.BREADCRUMB_HEIGHT;
    return Math.floor(((availableHeight - this.MIN_TAKEOFF_AREA_SIZE) / availableHeight) * 100);
  }

  private coreTakeoffFacade: CoreTakeoffFacade = inject(CoreTakeoffFacade);
  private takeoffToolbarItemsService = inject(TakeoffToolbarItemsService);
  private mepAuthenticationApi = inject(AuthenticateApi);
  private destroyRef = inject(DestroyRef);
  private gridRefreshService = inject(GridRefreshService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly elementRef = inject(ElementRef);

  private readonly resizeSubject = new Subject<void>();
  private static readonly RESIZE_DEBOUNCE_MS = 150;

  activeSearchToolbarItem: ToolbarOptions = ToolbarOptions.Favorites;

  readonly showHvacTakeoff = this.takeoffToolbarItemsService.showHvacTakeoff();
  readonly showAssembliesTakeoff = this.takeoffToolbarItemsService.showAssembliesTakeoff();
  readonly showEstimateAssembliesTakeoff = this.takeoffToolbarItemsService.showEstimateAssembliesTakeoff();
  readonly showRecommendedTakeoff = this.takeoffToolbarItemsService.showRecommendedTakeoff();
  readonly designationsEnabled = this.takeoffToolbarItemsService.designationsEnabled();
  readonly showSpecializedTakeoff = this.takeoffToolbarItemsService.showSpecializedTakeoff();

  constructor() {
    this.takeoffContainersStorageKey = `takeoff-containers-user-state-${this.mepAuthenticationApi.userId()}`;
    const rawConfig = this.localStorageService.get<TakeoffContainersStorage>(this.takeoffContainersStorageKey);
    this.splitConfig = rawConfig || { isContainerVisible: true, size: this.DEFAULT_AUDIT_TRAIL_PERCENT };

    // Legacy pixel value detection: sizes > 100 were stored in pixels before the percent migration.
    if (this.splitConfig.size > 100) {
      const availableHeight = window.innerHeight - this.BREADCRUMB_HEIGHT;
      this.splitConfig.size = Math.round((this.splitConfig.size / availableHeight) * 100);
    }

    // Debounced resize handler: only recalculate when the panel is visible.
    this.resizeSubject
      .pipe(
        debounceTime(AdaptiveLayoutTakeoffContainerComponent.RESIZE_DEBOUNCE_MS),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        if (this.splitConfig.isContainerVisible) {
          this.applyLatestSplitSize();
        }
        this.cdr.markForCheck();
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

    // ResizeObserver fires after layout is committed — correctly handles browser zoom
    // (Ctrl+scroll) where window.resize can fire before the DOM has settled.
    const resizeObserver = new ResizeObserver(() => this.resizeSubject.next());
    resizeObserver.observe(this.elementRef.nativeElement);
    this.destroyRef.onDestroy(() => resizeObserver.disconnect());
  }

  ngOnInit(): void {
    this.coreTakeoffFacade.takeoffCreated$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.refreshAuditTrail();
    });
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
      case ToolbarOptions.Specialized:
        return TakeoffContainerType.Specialized;
      default:
        return TakeoffContainerType.Library;
    }
  }

  private refreshAuditTrail(): void {
    if (this.splitViewAuditTrail) {
      this.splitViewAuditTrail.refreshAuditTrail();
    }
  }

  collapseTakeoffArea(): void {
    const availableHeight = window.innerHeight - this.BREADCRUMB_HEIGHT;
    this.takeoffAreaPercent = Math.ceil((this.MIN_TAKEOFF_AREA_SIZE / availableHeight) * 100);
    this.auditTrailPercent = 100 - this.takeoffAreaPercent;

    this.splitConfig.isContainerVisible = false;
    this.localStorageService.set(this.takeoffContainersStorageKey, this.splitConfig);
    this.refreshGridWithoutDataReload();
  }

  expandTakeoffArea(): void {
    this.applyLatestSplitSize();
    this.splitConfig.isContainerVisible = true;
    this.localStorageService.set(this.takeoffContainersStorageKey, this.splitConfig);
  }

  private applyLatestSplitSize(): void {
    const availableHeight = window.innerHeight - this.BREADCRUMB_HEIGHT;
    if (!availableHeight) return;

    let auditTrailPercent = this.splitConfig?.size
      ? this.splitConfig.size
      : this.DEFAULT_AUDIT_TRAIL_PERCENT;

    const max = this.maxAuditTrailPercent;
    if (auditTrailPercent > max) {
      auditTrailPercent = max;
      this.splitConfig.size = auditTrailPercent;
      this.localStorageService.set(this.takeoffContainersStorageKey, this.splitConfig);
    }

    this.auditTrailPercent = auditTrailPercent;
    this.takeoffAreaPercent = 100 - auditTrailPercent;
  }

  onDragEnd(e: IOutputData): void {
    const auditTrailPercent = e.sizes[1] as number;
    const isCollapsed = auditTrailPercent >= this.maxAuditTrailPercent;
    this.splitConfig.isContainerVisible = !isCollapsed;

    if (!isCollapsed) {
      this.splitConfig.size = Math.min(auditTrailPercent, this.maxAuditTrailPercent);
    }
    this.localStorageService.set(this.takeoffContainersStorageKey, this.splitConfig);
    this.isTakeoffContainerCollapsed.set(!this.splitConfig.isContainerVisible);

    this.refreshGridWithoutDataReload();
  }

  private refreshGridWithoutDataReload(): void {
    this.gridRefreshService.triggerGridRefreshWithoutDataReload();
  }

}

