import {
  ChangeDetectionStrategy,
  Component,
  computed,
  EventEmitter,
  input,
  Input,
  Output,
  output,
  signal,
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
  toggleCollapseButton = output<boolean>();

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

  isCollapsed = signal(!this.isCollapseButton());
  // Computed value for the chevron direction, inverted when isCollapseButton is true
  chevronDirection = computed(() => {
    console.log('toolbar - isCollapse button state:', this.isCollapseButton(), this.isCollapsed());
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

  private toggleCollapsedState(isCollapsed: boolean): void {
    this.isCollapsed.set(isCollapsed);
    this.toggleCollapseButton.emit(isCollapsed);
  }
}
