import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  input,
  Input,
  Output,
  model,
  signal,
  computed,
} from '@angular/core';
import { ToolbarOptions } from '../models/toolbar-options';

@Component({
  selector: 'mep-takeoff-toolbar',
  templateUrl: './takeoff-toolbar.component.html',
  styleUrls: ['./takeoff-toolbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class TakeoffToolbarComponent {
  @Output() activeToolbarItemChange = new EventEmitter<ToolbarOptions>();
  @Output() toggleCollapseButton = new EventEmitter<boolean>();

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
  isCollapseButton = input(false);

  isCollapsed = signal(false);
  // Computed value for the chevron direction, inverted when isCollapseButton is true
  chevronDirection = computed(() => {
    const invertDirection = this.isCollapseButton();
    const isCurrentlyCollapsed = this.isCollapsed();

    // If inverted, reverse the chevron direction logic
    if (invertDirection) {
      return isCurrentlyCollapsed ? 'chevron_double_up' : 'chevron_double_down';
    }

    // Default behavior
    return isCurrentlyCollapsed ? 'chevron_double_down' : 'chevron_double_up';
  });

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
    if (this.isCollapsed()) {
      this.toggleCollapsedState(false);
    }
  }

  get toolbarOptions() {
    return ToolbarOptions;
  }

  expandArea() {
    this.toggleCollapsedState(false);
  }

  collapseArea() {
    this.toggleCollapsedState(true);
  }

  /**
   * Toggles the collapsed state and emits the change event
   * @param isCollapsed New collapsed state
   */
  private toggleCollapsedState(isCollapsed: boolean): void {
    this.isCollapsed.set(isCollapsed);
    this.toggleCollapseButton.emit(isCollapsed);
  }
}
