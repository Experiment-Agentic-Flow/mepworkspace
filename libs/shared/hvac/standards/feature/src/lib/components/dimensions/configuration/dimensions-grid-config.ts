import { Injectable } from "@angular/core";
import { MEPGridOptions, createGridOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DimensionsGridColumnDefinition } from "./dimensions-grid-column-definition";

@Injectable()
export class DimensionsGridConfig {
  constructor(private columnDefinitions: DimensionsGridColumnDefinition) { }

  getGridOptions = (shape: string, onDimensionColumnDuplicateValidation: (event: any) => boolean): MEPGridOptions =>
    createGridOptions({
      columns: this.getGridColumns(shape, onDimensionColumnDuplicateValidation)
    });

  private getGridColumns(shape: string, onDimensionColumnDuplicateValidation: (event: any) => boolean): MEPColumnOptions[] {
    this.columnDefinitions.shape = shape;
    this.columnDefinitions.onDimensionColumnDuplicateValidation = onDimensionColumnDuplicateValidation;
    return [
      this.columnDefinitions.dimension,
      this.columnDefinitions.gauge,
    ];
  }
}
