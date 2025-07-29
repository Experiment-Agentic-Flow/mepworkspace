import {
  ChangeDetectionStrategy,
  Component,
  computed,
  EventEmitter,
  input,
  Input,
  model,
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

  isChevronDown = model.required<boolean>();
  chevronImageName = computed(() => {
    return this.isChevronDown() ? 'chevron_double_down' : 'chevron_double_up';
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
  }

  get toolbarOptions() {
    return ToolbarOptions;
  }

  toggleChevronButton(): void {
    this.isChevronDown.set(!this.isChevronDown());
    this.toggleCollapseButton.emit(this.isChevronDown());
  }
}
