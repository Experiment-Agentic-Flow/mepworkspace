import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../../../transloco.scope';
import { PropertyInfo, SelectedQuantityFieldMapping, QuantityMappingDetail, PropertyType } from '@hcworkspace/livecount/models/model';
import { combineLatest, Subject, takeUntil } from 'rxjs';
import { AddModelDialogService, getQuantityFields } from '../../../services/add-model-dialog.service';
import { MappingQuantities } from '../../../assets/default-data/mapping-quantities';
@Component({
  selector: 'mep-map-quantities',
  templateUrl: './map-quantities.component.html',
  styleUrl: './map-quantities.component.scss',
  standalone: false
})
export class MapQuantitiesComponent implements OnInit, OnDestroy {
  @Output() close = new EventEmitter();
  @Output() continue = new EventEmitter();
  private unsubscribe$ = new Subject<void>();
  description: string;
  quantityFields: SelectedQuantityFieldMapping[] = getQuantityFields();
  selectedQuantityFieldMappings: SelectedQuantityFieldMapping[] = [];
  quantityProperties: PropertyInfo[];
  excludedTypes = [PropertyType.Boolean,
    PropertyType.DateTime,
    PropertyType.Logical,
    PropertyType.StringValue
    ];

  constructor(
    private translocoService: TranslocoService,
    private addModelDialogService: AddModelDialogService
  ) {
    this.description = this.translocoService.translate(`${featureScopeName}.newModelList.mapQuantities.description`);
  }

  ngOnInit() {
    this.addModelDialogService.selectedModelProperties$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((selectedModelProperties) => {
        this.quantityProperties = selectedModelProperties.filter(
          (property) => !this.excludedTypes.includes(property.type)
        );
      });

    this.addModelDialogService.selectedQuantityFieldMappings$.pipe(takeUntil(this.unsubscribe$)).subscribe((quantityMappings) => {
      this.selectedQuantityFieldMappings = quantityMappings;
    });
  }

  cancel() {
    this.close.emit();
  }

  get showMessage(): boolean {
    return this.selectedQuantityFieldMappings.length < 1;
  }

  onContinue() {
    this.continue.emit();
  }

  onSelectedQuantityFieldsChanged(selectedFields: SelectedQuantityFieldMapping[]) {
    this.selectedQuantityFieldMappings = selectedFields;
    this.addModelDialogService.setSelectedQuantityFieldMappings(this.selectedQuantityFieldMappings);
  }

  deleteField(quantityFieldId: string) {
    this.selectedQuantityFieldMappings = this.selectedQuantityFieldMappings.filter((field) => field.id !== quantityFieldId);
    this.addModelDialogService.setSelectedQuantityFieldMappings(this.selectedQuantityFieldMappings);
  }

  onQuantityMappingsChange() {
    this.addModelDialogService.setSelectedQuantityFieldMappings(this.selectedQuantityFieldMappings);
  }

  onTagRemoval(quantityPropertyId: string, quantityFieldId: string) {
    const field = this.selectedQuantityFieldMappings.find((field) => field.id === quantityFieldId);
    if (field) {
      field.mappingFields = field.mappingFields.filter((mappingField) => mappingField !== quantityPropertyId);
      this.addModelDialogService.setSelectedQuantityFieldMappings(this.selectedQuantityFieldMappings);
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
