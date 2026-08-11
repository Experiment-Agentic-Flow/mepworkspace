import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-model-data-set-popup',
  templateUrl: './model-data-set-popup.component.html',
  styleUrl: './model-data-set-popup.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ModelDataSetPopupComponent {
  @Input() visible: boolean;
  @Output() setModelDataSet = new EventEmitter<boolean>();

  setModelDataSetChoice(choice: boolean): void {
    this.setModelDataSet.emit(choice);
  }
}
