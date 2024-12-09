import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../../transloco.scope';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';


@Component({
  selector: 'mep-select-toi-builder-properties',
  templateUrl: './select-toi-builder-properties.component.html',
  styleUrl: './select-toi-builder-properties.component.scss',
})
export class SelectToiBuilderPropertiesComponent implements OnChanges {
  @Output() close = new EventEmitter();
  @Output() continue = new EventEmitter<string[]>();
  @Input() selectedProperties: PropertyInfo[];
  description: string;
  warningMessage: string;
  properties: PropertyInfo[] = [];
  selectedToiBuilderProperties: string[] = [];

  constructor(private translocoService: TranslocoService) {
    this.description = this.translocoService.translate(`${featureScopeName}.newModelList.toiBuilder.description`);
    this.warningMessage = this.translocoService.translate(`${featureScopeName}.newModelList.toiBuilder.warningMessage`);
  }

  ngOnChanges() {
    this.reconcileSelectedProperties();
    this.properties = this.selectedProperties;
  }

  cancel() {
    this.close.emit();
  }

  continueToAddModel() {
    this.continue.emit(this.selectedToiBuilderProperties);
  }

  onTagRemoval(tagId: string) {
    this.selectedToiBuilderProperties = this.selectedToiBuilderProperties.filter((item) => item !== tagId);
  }

  //This is included to update the selectedTOIBuilderProperties if any changes are made to the selected properties using the back button.
  reconcileSelectedProperties() {
    this.selectedToiBuilderProperties = this.selectedToiBuilderProperties.filter((existingProperty) =>
      this.selectedProperties.some((selectedProperty) => selectedProperty.id === existingProperty)
    );
  }

}
