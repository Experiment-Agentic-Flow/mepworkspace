import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
  Signal,
  ViewChild,
  DestroyRef,
  effect,
} from '@angular/core';
import { TakeoffBottomPanelType, TakeoffLayoutMode } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { Observable } from 'rxjs';
import { TakeoffAuditTrailComponent } from '../takeoff-audit-trail/takeoff-audit-trail.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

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
  @Input() showHvacTakeoff$: Observable<boolean>;
  @Input() showAssembliesTakeoff$: Observable<boolean>;
  @Input() showEstimateAssembliesTakeoff$: Observable<boolean>;
  @Input() showRecommendedTakeoff$: Observable<boolean>;
  @Input() designationsEnabled: Signal<boolean>;
  @Input() isAutoFittingsEnabled$: Observable<boolean>;

  private coreTakeoffFacade: CoreTakeoffFacade = inject(CoreTakeoffFacade);
  private destroyRef = inject(DestroyRef);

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
  get activeSearchPanel(): TakeoffBottomPanelType {
    return this.mapToolbarOptionToPanelType(this.activeSearchToolbarItem);
  }

  @Output() takeoffToolbarMenuClicked = new EventEmitter<TakeoffBottomPanelType>();
  @Output() selectItemIdFromAuditTrail = new EventEmitter<string>();

  @ViewChild('splitViewAuditTrail') splitViewAuditTrail: TakeoffAuditTrailComponent;

  activeTakeoffLayoutMode: TakeoffLayoutMode = TakeoffLayoutMode.Standard;
  activeSearchToolbarItem: ToolbarOptions = ToolbarOptions.Favorites;

  // Expose to template
  takeoffLayoutModes = TakeoffLayoutMode;
  ToolbarOptions = ToolbarOptions;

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

  get takeoffBottomPanelType() {
    return TakeoffBottomPanelType;
  }
}
