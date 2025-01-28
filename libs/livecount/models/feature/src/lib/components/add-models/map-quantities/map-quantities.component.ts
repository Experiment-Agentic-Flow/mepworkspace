import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../../transloco.scope';
import { PropertyInfo, QuantityField, QuantityMappingDetail } from '@hcworkspace/livecount/models/model';
import { combineLatest, Subject, takeUntil } from 'rxjs';
import { AddModelDialogService, getQuantityFields } from '../../../services/add-model-dialog.service';
import { MappingQuantities } from '../../../assets/default-data/mapping-quantities';
@Component({
  selector: 'mep-map-quantities',
  templateUrl: './map-quantities.component.html',
  styleUrl: './map-quantities.component.scss',
})
export class MapQuantitiesComponent implements OnInit, OnDestroy {
  @Output() close = new EventEmitter();
  @Output() continue = new EventEmitter();
  quantityFields: QuantityField[] = [];
  private unsubscribe$ = new Subject<void>();
  showMessage: boolean = true;
  description: string;
  selectedQuantityFields: QuantityField[] = [];
  quantityProperties: PropertyInfo[];
  mappedQuantities: { [key: string]: string[] } = {};
  excludedTypes = ['boolean', 'datetime', 'logical', 'string'];

  constructor(
    private translocoService: TranslocoService,
    private addModelDialogService: AddModelDialogService
  ) {
    this.description = this.translocoService.translate(`${featureScopeName}.newModelList.mapQuantities.description`);
  }

  ngOnInit() {
    combineLatest([this.addModelDialogService.selectedModelProperties$, this.addModelDialogService.mappedQuantities$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([selectedModelProperties, mappedQuantities]) => {
        console.log('selectedModelProperties', selectedModelProperties);
        console.log('mappedQuantities', mappedQuantities);
        this.quantityProperties = selectedModelProperties.filter(
          (property) => !this.excludedTypes.includes(property.type)
        );
        if (mappedQuantities) {
          this.configureMappingsAndSelectedQuantityFields(mappedQuantities);
        }
        this.reconcileSelectedProperties();
      });
  }

  cancel() {
    this.close.emit();
  }

  onContinue() {
    const quantityMappingDetails: QuantityMappingDetail[] = Object.keys(this.mappedQuantities)
      .filter((key) => this.mappedQuantities[key].length > 0)
      .map((key) => ({
        quantityName: key as MappingQuantities,
        mappingFields: this.mappedQuantities[key],
      }));
    this.addModelDialogService.setMappedQuantities(quantityMappingDetails);
    this.continue.emit();
  }

  addQuantityFields(selectedFields: QuantityField[]) {
    this.selectedQuantityFields = selectedFields;
    this.showMessage = this.selectedQuantityFields.length < 1;

    Object.keys(this.mappedQuantities).forEach((key) => {
      if (!this.selectedQuantityFields.some((field) => field.id === key)) {
        delete this.mappedQuantities[key];
      }
    });
  }

  //This is included to update the map quantities if any changes are made to the selected properties using the back button.
  reconcileSelectedProperties() {
    console.log('reconcileSelectedProperties', JSON.stringify(this.mappedQuantities));
    Object.keys(this.mappedQuantities).forEach((key) => {
      this.mappedQuantities[key] = this.mappedQuantities[key].filter((quantityId) =>
        this.quantityProperties.some((property) => property.id === quantityId)
      );
    });
  }

  configureMappingsAndSelectedQuantityFields(quantityMappings: QuantityMappingDetail[]) {
    this.mappedQuantities = {};
    this.quantityFields = getQuantityFields();
    this.selectedQuantityFields = [];

    quantityMappings.forEach((qtyMapping) => {
      this.mappedQuantities[qtyMapping.quantityName] = qtyMapping.mappingFields;
      const matchingField = this.quantityFields.find((field) => field.id === qtyMapping.quantityName);
      if (matchingField) {
        this.selectedQuantityFields.push(matchingField);
      }
    });

    this.showMessage = this.selectedQuantityFields.length < 1;
  }

  deleteField(quantityFieldId: string) {
    this.selectedQuantityFields = this.selectedQuantityFields.filter((item) => item.id !== quantityFieldId);
    delete this.mappedQuantities[quantityFieldId];
    this.showMessage = this.selectedQuantityFields.length < 1;
  }

  onTagRemoval(quantityPropertyId: string, quantityFieldId: string) {
    if (this.mappedQuantities[quantityFieldId]) {
      this.mappedQuantities[quantityFieldId] = this.mappedQuantities[quantityFieldId].filter(
        (item) => item !== quantityPropertyId
      );
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
