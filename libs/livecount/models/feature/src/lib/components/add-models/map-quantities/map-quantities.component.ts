import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../../transloco.scope';
import { PropertyInfo, QuantityField, QuantityMappingDetail } from '@hcworkspace/livecount/models/model';
import { MappingQuantities } from '../../../assets/default-data/mapping-quantities';

@Component({
  selector: 'mep-map-quantities',
  templateUrl: './map-quantities.component.html',
  styleUrl: './map-quantities.component.scss',
})
export class MapQuantitiesComponent implements OnChanges {
  @Output() close = new EventEmitter();
  @Output() continue = new EventEmitter<QuantityMappingDetail[]>();
  @Input() selectedProperties: PropertyInfo[];
  showMessage: boolean = true;
  description: string;
  selectedQuantityFields: QuantityField[] = [];
  quantityProperties: PropertyInfo[];
  mappedQuantities: { [key: string]: string[] } = {};
  excludedTypes = ['boolean', 'datetime', 'logical', 'string'];

  constructor(private translocoService: TranslocoService) {
    this.description = this.translocoService.translate(`${featureScopeName}.newModelList.mapQuantities.description`);
  }

  ngOnChanges() {
    this.quantityProperties = this.selectedProperties.filter(property =>
      !this.excludedTypes.includes(property.type));
      this.reconcileSelectedProperties();
  }

  cancel() {
    this.close.emit();
  }

  onContinue() {
    const quantityMappingDetails: QuantityMappingDetail[] = Object.keys(this.mappedQuantities)
      .filter(key => this.mappedQuantities[key].length > 0)
      .map(key => ({
        quantityName: key as MappingQuantities,
        mappingFields: this.mappedQuantities[key],
      }));

    this.continue.emit(quantityMappingDetails);
  }

  addQuantityFields(selectedFields: QuantityField[]) {
    this.selectedQuantityFields = selectedFields;
    this.showMessage = this.selectedQuantityFields.length < 1;

    Object.keys(this.mappedQuantities).forEach(key => {
      if (!this.selectedQuantityFields.some(field => field.id === key)) {
        delete this.mappedQuantities[key];
      }
    })
  }
  
  //This is included to update the map quantities if any changes are made to the selected properties using the back button.
  reconcileSelectedProperties() {
    Object.keys(this.mappedQuantities).forEach((key) => {
      this.mappedQuantities[key] = this.mappedQuantities[key].filter((quantityId) =>
        this.quantityProperties.some((property) => property.id === quantityId)
      );
    });
  }

  deleteField(quantityFieldId: string) {
    this.selectedQuantityFields = this.selectedQuantityFields.filter((item) => item.id !== quantityFieldId);
    delete this.mappedQuantities[quantityFieldId];
    this.showMessage = this.selectedQuantityFields.length < 1;
  }

  onTagRemoval(quantityPropertyId: string, quantityFieldId: string) {
    if (this.mappedQuantities[quantityFieldId]) {
      this.mappedQuantities[quantityFieldId] = this.mappedQuantities[quantityFieldId].filter((item) => item !== quantityPropertyId);
    }
  }

}
