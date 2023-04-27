import { Injectable } from "@angular/core";
import { MEPGridOptions, createGridOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { PressureClassesGridColumnDefinition } from "./pressure-classes-grid-column-definition";

@Injectable()
export class PressureClassesGridConfig {
  constructor(private columnDefinitions: PressureClassesGridColumnDefinition)
  {}

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getGridColumns()
    });

  private getGridColumns() : MEPColumnOptions[] {
    return [
      this.columnDefinitions.dimension,
      this.columnDefinitions.gauge,
    ];
  }
}
