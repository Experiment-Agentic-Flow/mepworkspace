import { Injectable, OnDestroy } from '@angular/core';
import {
  createColumnOptions,
  createRequiredRule,
  MEPColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { ThumbnailCellTemplateComponent } from '../template/thumbnail-cell-template/thumbnail-cell-template.component';
import { VersionCellTemplateComponent } from '../template/version-cell-template/version-cell-template.component';
@Injectable({
  providedIn: 'root',
})
export class ModelGridColumnDefinition implements OnDestroy {
  isAlive = true;
  statusItems = [
    { id: "0", value: this.translocoService.translate('modelsFeature.newModelList.modelStatus.none') },
    { id: "1", value: this.translocoService.translate('modelsFeature.newModelList.modelStatus.inProgress') },
    { id: "2", value: this.translocoService.translate('modelsFeature.newModelList.modelStatus.complete') },
  ];

  constructor(private translocoService: TranslocoService) {}

  get selection(): MEPColumnOptions {
    return <Partial<MEPColumnOptions>>{
      type: 'selection',
      width: '5%',
      headerCellTemplate: 'multiSelection',
      cssClass: 'large-checkbox',
    };
  }

  get thumbnailPath(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'activeVersion.thumbnailPath',
      cssClass: 'read-only-cell',
      width: '12%',
      customCellTemplate: {
        templateName: 'thumbnailTemplate',
        component: ThumbnailCellTemplateComponent,
      },
      allowSorting: false,
    });
  }

  get name(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'activeVersion.name',
      caption: this.translocoService.translate('modelsFeature.newModelList.name'),
      cssClass: 'read-only-cell',
      sortOrder: 'asc',
      sortingMethod: this.sortingMethod,
      allowSorting: true,
      allowEditing: true,
      allowSearch: true,
      width: '38%',
      validationRules: [
        createRequiredRule({
          type: 'required',
          message: this.translocoService.translate('modelsFeature.validations.modelNameRequiredMessage'),
        }),
      ],
    });
  }

  get version(): MEPColumnOptions {
  return createColumnOptions({
    dataField: 'activeVersion.versionText',
    caption: this.translocoService.translate('modelsFeature.newModelList.version'),
    cssClass: 'read-only-cell',
    width: '10%',
    customCellTemplate: {
      templateName: 'versionTemplate',
      component: VersionCellTemplateComponent,
    },
    allowSorting: true,
    allowEditing: true,
  });
}

  get status(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'status',
      caption: this.translocoService.translate('modelsFeature.newModelList.status'),
      allowEditing: true,
      showEditorAlways: false,
      cssClass: 'editable-dropdown-cell',
      width: '15%',
      lookup: { dataSource: this.statusItems, displayExpr: 'value', valueExpr: 'id' },
      allowSorting: true,
    });
  }

  get uploaded(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'activeVersion.uploadedAt',
      dataType: 'date',
      format: this.translocoService.translate('modelsFeature.newModelList.dateFormat'),
      caption: this.translocoService.translate('modelsFeature.newModelList.uploaded'),
      cssClass: 'read-only-cell',
      width: '20%',
      allowSorting: true,
    });
  }

  sortingMethod(value1, value2) {
    if (!value1 && value2) return -1;                          
    if (!value1 && !value2) return 0;
    if (value1 && !value2) return 1;
    // Determines whether two strings are equivalent in the current locale
    return value1.localeCompare(value2, undefined, { numeric: true, sensitivity: 'base' });
  }
  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
