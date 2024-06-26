import { Component, EventEmitter, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../../transloco.scope';
import { QuantityField } from '@hcworkspace/livecount/models/model';

@Component({
  selector: 'mep-map-quantities',
  templateUrl: './map-quantities.component.html',
  styleUrl: './map-quantities.component.scss',
})
export class MapQuantitiesComponent {
  @Output() close = new EventEmitter();
  @Output() continue = new EventEmitter<string[]>();
  showMessage: boolean = true;
  description: string;
  selectedQuantityFields: QuantityField[] = [];

  constructor(private translocoService: TranslocoService) {
    this.description = this.translocoService.translate(`${featureScopeName}.newModelList.mapQuantities.description`);
  }
  cancel() {
    this.close.emit();
  }
  onContinue() {
    this.continue.emit();
  }
  addQuantityFields(selectedFields: QuantityField[]) {
    this.selectedQuantityFields = selectedFields;
    this.showMessage = this.selectedQuantityFields.length < 1;
  }
  deleteField(quantityField: QuantityField, event: any) {
    this.selectedQuantityFields = this.selectedQuantityFields.filter((item) => item.id !== quantityField.id);
    this.showMessage = this.selectedQuantityFields.length < 1;
  }
}
