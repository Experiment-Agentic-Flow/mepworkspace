import { Injectable } from "@angular/core";
import { MEPGridOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from "@ngneat/transloco";
import { JobConfigurationGridColumnDefinition } from "./job-configuration-grid-column-definition";

@Injectable()
export class JobConfigurationGridConfig {
  constructor(
    public translocoService: TranslocoService,
    public columnDefinitions: JobConfigurationGridColumnDefinition
    ) { }

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getGridColumns()
    });

  private getGridColumns() {
    return [
      this.columnDefinitions.importedFileHeader,
      this.columnDefinitions.mappedTo,
      this.columnDefinitions.businessRule,
      this.columnDefinitions.notes,
      this.columnDefinitions.mapStatus,
      this.columnDefinitions.approvalStatus
    ];
  }
}