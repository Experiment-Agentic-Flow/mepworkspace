import { Injectable } from "@angular/core";
import { MEPGridOptions, createGridOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from "@ngneat/transloco";
import { GaugesGridColumnDefinition } from "./gauges-grid-column-definition";

@Injectable()
export class GaugesGridConfig {
  constructor(
    public translocoService: TranslocoService,
    public columnDefinitions: GaugesGridColumnDefinition
    ) { }

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getGridColumns()
    });

  private getGridColumns() : MEPColumnOptions[] {
    return [
      this.columnDefinitions.gauge,
      this.columnDefinitions.weight,
      this.columnDefinitions.flatSheetPrice,
    ];
  }
}