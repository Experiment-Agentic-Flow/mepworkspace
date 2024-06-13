import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../../transloco.scope';


@Component({
  selector: 'mep-select-toi-builder-properties',
  templateUrl: './select-toi-builder-properties.component.html',
  styleUrl: './select-toi-builder-properties.component.scss',
})
export class SelectToiBuilderPropertiesComponent {
  @Output() close = new EventEmitter();
  @Output() continue = new EventEmitter<string[]>();
  @Input() selectedProperties: string[];
  description: string;
  warningMessage: string;
  properties: { id: string; value: string}[];
  selectedToiBuilderProperties: string[] = [];

  constructor(private translocoService: TranslocoService) {
    this.description = this.translocoService.translate(`${featureScopeName}.newModelList.toiBuilder.description`);
    this.warningMessage = this.translocoService.translate(`${featureScopeName}.newModelList.toiBuilder.warningMessage`);
  }
  ngOnInit() {
    this.properties = this.selectedProperties.map((property) => {
      return { id: property, value: property.split(',')[0]};
    });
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

}
