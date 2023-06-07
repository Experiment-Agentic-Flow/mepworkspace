import { Injectable } from "@angular/core";
import { MEPGridOptions, createGridOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DimensionsGridColumnDefinition } from "./dimensions-grid-column-definition";

@Injectable()
export class DimensionsGridConfig {
  constructor(private columnDefinitions: DimensionsGridColumnDefinition) { }

  getGridOptions = (shape: string): MEPGridOptions =>
    createGridOptions({
      columns: this.getGridColumns(shape)
    });

  private getGridColumns(shape: string): MEPColumnOptions[] {
    this.columnDefinitions.shape = shape;
    return [
      this.columnDefinitions.dimension,
      this.columnDefinitions.gauge,
    ];
  }
}
