import { Component, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';
import { DxPopupModule } from 'devextreme-angular';
import { TranslocoModule } from '@jsverse/transloco';
import { FormsModule } from '@angular/forms';

export interface UpdatePricesSelection {
  updatePrices: boolean;
  overwritePrices: boolean;
}

@Component({
  selector: 'update-prices-dialog',
  templateUrl: './update-prices.component.html',
  styleUrls: ['./update-prices.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslocoModule, DxPopupModule, FormsModule],
})
export class UpdatePricesComponent {
  @Output() closed = new EventEmitter<void>();
  @Output() confirmed = new EventEmitter<UpdatePricesSelection>();

  private _updatePricesChecked = false;
  get updatePricesChecked(): boolean {
    return this._updatePricesChecked;
  }
  set updatePricesChecked(value: boolean) {
    this._updatePricesChecked = value;
    if (!value) {
      this.overwritePricesChecked = false;
    }
  }

  overwritePricesChecked = false;

  onCancelClick(): void {
    this.closed.emit();
  }

  onUpdateClick(): void {
    this.confirmed.emit({
      updatePrices: this.updatePricesChecked,
      overwritePrices: this.overwritePricesChecked,
    });
  }
}
