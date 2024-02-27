import { Injectable } from "@angular/core";
import { AllBomsGridColumnDefinition } from "./all-boms-grid-column-definition";
import { MEPGridOptions, createGridOptions } from "@hcworkspace/shared/user-interface/mep-grid";

@Injectable()
export class AllBomsGridConfig {
  constructor(private columnDefinitions: AllBomsGridColumnDefinition) {}

  getGridOptions(): MEPGridOptions {
    return createGridOptions({
      columns: this.getGridColumns()
    });
  }

  getGridColumns() {
    return [
      this.columnDefinitions.bomName,
      this.columnDefinitions.projectName,
      this.columnDefinitions.lastUpdatedDate
    ]
  }
}