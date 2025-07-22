import { ChangeDetectionStrategy, Component, EventEmitter, input, Input, Output } from '@angular/core';
import { ToolbarOptions } from '../models/toolbar-options';

@Component({
  selector: 'mep-takeoff-toolbar',
  templateUrl: './takeoff-toolbar.component.html',
  styleUrls: ['./takeoff-toolbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class TakeoffToolbarComponent {
  @Output() activeToolbarItemChange = new EventEmitter<ToolbarOptions>();
  @Output() isAreaCollapsedChanged = new EventEmitter<boolean>();

  @Input() showNextButton = false;
  @Input() nextButtonText: string;
  @Input() nextButtonRouterLink: string;
  @Input() showFavoritesTakeoff = true;
  @Input() showHvacTakeoff = false;
  @Input() showAssembliesTakeoff = false;
  @Input() showEstimateAssembliesTakeoff = false;
  @Input() showRecommendedTakeoff = false;
  @Input() showDesignationsTakeoff = false;
  @Input() showAuditTrail = true;
  @Input() isAddTakeoffDisabled = false;
  @Input() allowCombinePrimaryDrawing = false;
  @Input() showExpandCollapseButton = false;
  @Input() isChevronUp = false;

  private _activeToolbarItem: ToolbarOptions;
  isAreaCollapsed: boolean = false;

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
    if (this.isAreaCollapsed) {
      this.isAreaCollapsed = false;
      this.isChevronUp = !this.isChevronUp;
      this.isAreaCollapsedChanged.emit(this.isAreaCollapsed);
    }
  }

  get toolbarOptions() {
    return ToolbarOptions;
  }

  expandArea(){
    this.isAreaCollapsed = false;
    this.isChevronUp = !this.isChevronUp;
    this.isAreaCollapsedChanged.emit(this.isAreaCollapsed);
  }

  collapseArea(){
    this.isAreaCollapsed = true;
    this.isChevronUp = !this.isChevronUp;
    this.isAreaCollapsedChanged.emit(this.isAreaCollapsed);
  }
}
