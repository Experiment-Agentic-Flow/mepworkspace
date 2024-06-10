import { Component, EventEmitter, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../../transloco.scope';

@Component({
  selector: 'mep-map-quantities',
  templateUrl: './map-quantities.component.html',
  styleUrl: './map-quantities.component.scss',
})
export class MapQuantitiesComponent {
  @Output() close = new EventEmitter();
  @Output() continue = new EventEmitter<string[]>();
  description: string;

  constructor(private translocoService: TranslocoService) {
    this.description = this.translocoService.translate(`${featureScopeName}.newModelList.mapQuantities.description`);
  }
  cancel() {
    this.close.emit();
  }
  continueToAddToiBuilderProperties() {
    this.continue.emit();
  }
}
