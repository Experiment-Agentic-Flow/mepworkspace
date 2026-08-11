import {
  Component,
  Output,
  Input,
  EventEmitter,
  OnChanges,
  SimpleChanges,
  ChangeDetectionStrategy,
} from '@angular/core';
import { MAX_SELECTION_LIMIT_MESSAGE } from '@hcworkspace/vendorweb3d/shared/model';
import { ValueChangedEvent } from 'devextreme/ui/check_box';

@Component({
  selector: 'mep-multi-select-checkbox',
  templateUrl: './multi-select-checkbox.component.html',
  styleUrl: './multi-select-checkbox.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class MultiSelectCheckboxComponent implements OnChanges {
  @Input() selectionState: boolean | null; // false - unchecked, true - checked, null - indeterminate
  @Input() isMaxSelectionReached: boolean;
  @Output() checkboxChanged = new EventEmitter<boolean>();
  selectionLimitWarning = MAX_SELECTION_LIMIT_MESSAGE;
  isDisabled = false;

  ngOnChanges({ selectionState, isMaxSelectionReached }: SimpleChanges): void {
    this.isDisabled = selectionState?.currentValue === false && isMaxSelectionReached?.currentValue;
  }

  handleCheckboxClick(event: ValueChangedEvent): void {
    this.checkboxChanged.emit(event.value);
  }
}
