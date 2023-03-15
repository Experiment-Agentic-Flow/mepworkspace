import { Injectable } from "@angular/core";
import { MEPGridOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from "@ngneat/transloco";
import { TestConfigurationGridColumnDefinition } from "./test-configuration-grid-column-definition";

@Injectable()
export class TestConfigurationGridConfig {
  constructor(
    public translocoService: TranslocoService,
    public columnDefinitions: TestConfigurationGridColumnDefinition
    ) { }

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getGridColumns()
    });

  private getGridColumns() {
    return [
      this.columnDefinitions.gauge,
      this.columnDefinitions.weight,
      this.columnDefinitions.flatSheetLength,
      this.columnDefinitions.flatSheetPrice,
    ];
  }
}