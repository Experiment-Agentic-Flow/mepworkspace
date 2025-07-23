import { Component, EventEmitter, inject, Input, OnInit, Output, signal } from '@angular/core';

import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { TakeoffToolbarItemsService } from '../../services/takeoff-toolbar-items.service';
import { TakeoffContainerType } from '@hcworkspace/takeoff/estimate/model';

@Component({
  selector: 'mep-takeoff-container',
  templateUrl: './takeoff-container.component.html',
  styleUrls: ['./takeoff-container.component.scss'],
  standalone: false,
})
export class TakeoffContainerComponent implements OnInit {
  @Input() activeContainer: TakeoffContainerType;
  @Input() isPanelOpen = true;
  @Input() isQuantityReadOnly: boolean;
  @Input() showNextButton = false;
  @Input() isAddTakeoffDisabled = false;
  @Input() allowCombinePrimaryDrawing = false;
  @Input() isTakeoffBottomPanelDisabled = false;
  @Input() hasGraphicalTakeoff = false;
  @Input() showExpandCollapseButton = true;

  // Signal-based approach for chevron state
  private _isChevronUp = signal(false);

  // Maintain backward compatibility with existing API
  @Input() set isChevronUp(value: boolean) {
    this._isChevronUp.set(value);
  }

  // Expose the signal value as a getter
  get isChevronUp(): boolean {
    return this._isChevronUp();
  }

  @Output() onTakeoffToolbarMenuClicked = new EventEmitter<TakeoffContainerType>();
  @Output() selectItemIdFromAuditTrail = new EventEmitter<string>();
  @Output() isAreaCollapsedChanged = new EventEmitter<boolean>();

  private takeoffToolbarItemsService = inject(TakeoffToolbarItemsService);

  readonly showHvacTakeoff = this.takeoffToolbarItemsService.showHvacTakeoff();
  readonly showAssembliesTakeoff = this.takeoffToolbarItemsService.showAssembliesTakeoff();
  readonly showEstimateAssembliesTakeoff = this.takeoffToolbarItemsService.showEstimateAssembliesTakeoff();
  readonly showRecommendedTakeoff = this.takeoffToolbarItemsService.showRecommendedTakeoff();
  readonly designationsEnabled = this.takeoffToolbarItemsService.designationsEnabled();

  summaryRouterLink = '/summary';
  activeToolbarItem: ToolbarOptions;

  ngOnInit() {
    this.setInitialActiveToolbarItem();
  }

  setInitialActiveToolbarItem() {
    this.activeToolbarItem = ToolbarOptions.AuditTrail;
  }

  onActiveToolbarItemChange(toolbarItem: ToolbarOptions) {
    switch (toolbarItem) {
      case ToolbarOptions.Favorites:
        this.onTakeoffToolbarMenuClicked.emit(TakeoffContainerType.Favorites);
        break;
      case ToolbarOptions.AuditTrail:
        this.onTakeoffToolbarMenuClicked.emit(TakeoffContainerType.AuditTrail);
        break;
      case ToolbarOptions.CustomItem:
        this.onTakeoffToolbarMenuClicked.emit(TakeoffContainerType.CustomItem);
        break;
      case ToolbarOptions.Search:
        this.onTakeoffToolbarMenuClicked.emit(TakeoffContainerType.Library);
        break;
      case ToolbarOptions.Assemblies:
        this.onTakeoffToolbarMenuClicked.emit(TakeoffContainerType.Assemblies);
        break;
      case ToolbarOptions.EstimateAssemblies:
        this.onTakeoffToolbarMenuClicked.emit(TakeoffContainerType.EstimateAssemblies);
        break;
      case ToolbarOptions.HVAC:
        this.onTakeoffToolbarMenuClicked.emit(TakeoffContainerType.HVAC);
        break;
      case ToolbarOptions.Recommended:
        this.onTakeoffToolbarMenuClicked.emit(TakeoffContainerType.Recommended);
        break;
      case ToolbarOptions.Designations:
        this.onTakeoffToolbarMenuClicked.emit(TakeoffContainerType.Designations);
        break;
    }
  }

  onSelectItemId(id: string) {
    this.selectItemIdFromAuditTrail.emit(id);
  }

  onIsAreaCollapsedChanged(isCollapsed: boolean): void {
    // Update the chevron state based on collapsed state
    this._isChevronUp.set(!isCollapsed);
    // Forward the event to parent components
    this.isAreaCollapsedChanged.emit(isCollapsed);
  }
}
