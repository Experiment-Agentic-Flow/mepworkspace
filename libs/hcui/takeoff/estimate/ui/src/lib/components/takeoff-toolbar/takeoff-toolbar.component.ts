import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { ToolbarOptions } from '../models/toolbar-options';

@Component({
  selector: 'mep-takeoff-toolbar',
  templateUrl: './takeoff-toolbar.component.html',
  styleUrls: ['./takeoff-toolbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TakeoffToolbarComponent {
  @Output() favoritesTakeoffClicked = new EventEmitter<ToolbarOptions>();
  @Output() searchClicked = new EventEmitter<ToolbarOptions>();
  @Output() addCustomItemClicked = new EventEmitter<ToolbarOptions>();
  @Output() auditTrailClicked = new EventEmitter<ToolbarOptions>();
  @Output() activeToolbarItemChange = new EventEmitter<ToolbarOptions>();
  @Output() hvacTakeoffClicked = new EventEmitter<ToolbarOptions>();
  @Output() assembliesTakeoffClicked = new EventEmitter<ToolbarOptions>();
  @Output() estimateAssembliesTakeoffClicked = new EventEmitter<ToolbarOptions>();
  @Output() recommendedTakeoffClicked = new EventEmitter<ToolbarOptions>();

  @Input() showNextButton = false;
  @Input() nextButtonText: string;
  @Input() nextButtonRouterLink: string;
  @Input() showFavoritesTakeoff = true;
  @Input() showHvacTakeoff = false;
  @Input() showAssembliesTakeoff = false;
  @Input() showEstimateAssembliesTakeoff = false;
  @Input() showRecommendedTakeoff = false;
  @Input() showAuditTrail = true;
  @Input() isAddTakeoffDisabled = false;
  @Input() isSaveEditedAssembliesEnabled = false;
  @Input() allowCombinePrimaryDrawing = false;

  private _activeToolbarItem: ToolbarOptions;

  get activeToolbarItem() {
    return this._activeToolbarItem;
  }
  @Input() set activeToolbarItem(value: ToolbarOptions) {
    this._activeToolbarItem = value;
  }

  constructor() {}

  onTakeoffToolbarItemClick(toolbarItem: ToolbarOptions) {
    this._activeToolbarItem = toolbarItem;
    this.activeToolbarItemChange.emit(toolbarItem);

    switch (toolbarItem) {
      case ToolbarOptions.Favorites:
        this.favoritesTakeoffClicked.emit(toolbarItem);
        break;
      case ToolbarOptions.AuditTrail:
        this.auditTrailClicked.emit(toolbarItem);
        break;
      case ToolbarOptions.CustomItem:
        this.addCustomItemClicked.emit(toolbarItem);
        break;
      case ToolbarOptions.Search:
        this.searchClicked.emit(toolbarItem);
        break;
      case ToolbarOptions.Assemblies:
        this.assembliesTakeoffClicked.emit(toolbarItem);
        break;
      case ToolbarOptions.EstimateAssemblies:
        this.estimateAssembliesTakeoffClicked.emit(toolbarItem);
        break;
      case ToolbarOptions.HVAC:
        this.hvacTakeoffClicked.emit(toolbarItem);
        break;
      case ToolbarOptions.Recommended:
        this.recommendedTakeoffClicked.emit(toolbarItem);
        break;
    }
  }

  get toolbarOptions() {
    return ToolbarOptions;
  }
}
