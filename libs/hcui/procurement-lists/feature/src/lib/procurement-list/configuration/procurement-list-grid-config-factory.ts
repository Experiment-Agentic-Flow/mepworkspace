import { Injectable } from "@angular/core";
import { ContentViewType, MEPGridOptions } from "@hcworkspace/hcui/shared/ui";
import { ProcurementListGridNaMechanicalConfig } from "./procurement-list-grid-na-mechanical.config";

@Injectable({ providedIn: 'root' })
export class ProcurementListConfigFactory {
  constructor(
    private gridConfigNAMechanical: ProcurementListGridNaMechanicalConfig,

  ) {}

  getGridOptions = (viewType: ContentViewType): MEPGridOptions => {
    switch (viewType) {
      case ContentViewType.NAMechanical:
        return this.gridConfigNAMechanical.options;

    }
  };
}
