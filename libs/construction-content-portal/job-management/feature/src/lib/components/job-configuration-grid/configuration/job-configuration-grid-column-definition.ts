import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Injectable } from "@angular/core";
import { MappedToCellTemplateComponent } from '../templates/mapped-to-cell-template.component';
import { ImportedHeaderCellTemplateComponent } from '../templates/imported-header-cell-template.component';
import { NotesCellTemplateComponent } from '../templates/notes-cell-template.component';
import { ApprovalStatusCellTemplateComponent } from '../templates/approval-status-cell-template.component';
import { MapStatusCellTemplateComponent } from '../templates/map-status-cell-template.component';
import { BusinessRulesCellTemplateComponent } from '../templates/business-rules-cell-template.component';
import mockData from '../../../assets/json/jobConfigurationMock1.json';
@Injectable()
export class JobConfigurationGridColumnDefinition {
  public importedHeadersCount: number;
  constructor(private translocoService: TranslocoService) {
    this.importedHeadersCount = mockData.length;
  }

  get importedFileHeader() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: "Imported file header" + " " + "(" +this.importedHeadersCount+ ")",
      dataField: 'importedFileHeader',
      name: 'importedFileHeader',
      minWidth: 200,
      customCellTemplate : {
        templateName: 'importedHeaderTemplate',
        component: ImportedHeaderCellTemplateComponent
      },
    })
  }

  get mappedTo() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: "Mapped To",
      dataField: 'mappedTo',
      name: 'mappedTo',
      minWidth: 200,
      customCellTemplate : {
        templateName: 'mappedToTemplate',
        component: MappedToCellTemplateComponent
      },
    })
  }

  get businessRule() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: "Business Rule",
      dataField: 'businessRule',
      name: 'businessRule',
      minWidth: 200,
      customCellTemplate : {
        templateName: 'businessRulesTemplate',
        component: BusinessRulesCellTemplateComponent
      },
    })
  }

  get notes() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: "Notes",
      dataField: 'notes',
      name: 'notes',
      customCellTemplate : {
        templateName: 'notesTemplate',
        component: NotesCellTemplateComponent
      },
    })
  }

  get mapStatus() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: "Map Status",
      dataField: 'mapStatus',
      name: 'mapStatus',
      customCellTemplate : {
        templateName: 'mapStatusTemplate',
        component: MapStatusCellTemplateComponent
      },
    })
  }

  get approvalStatus() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: "Approval Status",
      dataField: 'approvalStatus',
      name: 'approvalStatus',
      allowSorting: false,
      customCellTemplate : {
        templateName: 'approvalStatusTemplate',
        component: ApprovalStatusCellTemplateComponent
      },
    })
  }

}
