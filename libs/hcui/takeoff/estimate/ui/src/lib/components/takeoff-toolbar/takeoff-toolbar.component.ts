import { ChangeDetectionStrategy, Component, EventEmitter, input, Input, Output, model, signal, computed } from '@angular/core';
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
  
  // Signal-based implementation of isCollapsed
  isCollapsed = signal(false);
  // Input for initial collapsed state
  @Input() set isChevronUp(value: boolean) {
    // isChevronUp is the inverse of isCollapsed
    this.isCollapsed.set(!value);
  }

  private _activeToolbarItem: ToolbarOptions;
  
  // Computed value for the chevron direction
  chevronDirection = computed(() => this.isCollapsed() ? 'chevron_double_up' : 'chevron_double_down');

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
    if (this.isCollapsed()) {
      this.toggleCollapsedState(false);
    }
  }

  get toolbarOptions() {
    return ToolbarOptions;
  }

  expandArea(){
    this.toggleCollapsedState(false);
  }

  collapseArea(){
    this.toggleCollapsedState(true);
  }
  
  /**
   * Toggles the collapsed state and emits the change event
   * @param isCollapsed New collapsed state
   */
  private toggleCollapsedState(isCollapsed: boolean): void {
    this.isCollapsed.set(isCollapsed);
    this.isAreaCollapsedChanged.emit(isCollapsed);
  }
}
