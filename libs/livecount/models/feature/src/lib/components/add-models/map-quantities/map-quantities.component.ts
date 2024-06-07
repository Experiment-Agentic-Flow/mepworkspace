import { Component, EventEmitter, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../../transloco.scope';
import { MappingQuantities } from '../../../assets/default-data/mapping-quantities';

@Component({
  selector: 'mep-map-quantities',
  templateUrl: './map-quantities.component.html',
  styleUrl: './map-quantities.component.scss',
})
export class MapQuantitiesComponent {
  @Output() close = new EventEmitter();
  @Output() continue = new EventEmitter<string[]>();
  description: string;
  message: string;
  quantities: string[] = [];
  dropdownOpen: boolean = false;

  constructor(private translocoService: TranslocoService) {
    this.description = this.translocoService.translate(`${featureScopeName}.newModelList.mapQuantities.description`);
    this.message = this.translocoService.translate(`${featureScopeName}.newModelList.mapQuantities.warningMessage`);
    this.quantities = Object.keys(MappingQuantities).map((key) => MappingQuantities[key]);
  }
  cancel() {
    this.close.emit();
  }

  continueToAddToiBuilderProperties() {
    this.continue.emit();
  }
  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }
  fill() {}

  applyFields() {}
}
