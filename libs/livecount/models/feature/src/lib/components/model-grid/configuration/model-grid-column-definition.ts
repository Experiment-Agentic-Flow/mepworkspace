import { Injectable, OnDestroy } from '@angular/core';
import {
  createColumnOptions,
  createRequiredRule,
  getDateFormatter,
  MEPColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { ThumbnailCellTemplateComponent } from '../template/thumbnail-cell-template/thumbnail-cell-template.component';
import { VersionIconCellTemplateComponent } from '../template/version-icon-cell-template/version-icon-cell-template.component';
import { ShowHidePreviousVersionsCellTemplateComponent } from '../template/show-hide-previous-versions-cell-template/show-hide-previous-versions-cell-template.component';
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
      sortingMethod: this.sortingMethod,
      allowSorting: true,
      allowEditing: true,
      allowSearch: true,
      width: '25%', 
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
      cssClass: 'editable-cell',
      width: '70px',
      sortOrder: 'asc',
      sortIndex: 0,
      sortingMethod: this.sortingMethod,
      allowSorting: true,
      allowEditing: true,
    });
  }

  get versionIcon(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'newestAvailableVersion',
      caption: '',
      cssClass: 'read-only-cell',
      width: '50px',
      allowEditing: false,
      customCellTemplate: {
        templateName: 'versionIconTemplate',
        component: VersionIconCellTemplateComponent,
      },
    });
  }

  get status(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'status',
      caption: this.translocoService.translate('modelsFeature.newModelList.status'),
      allowEditing: true,
      showEditorAlways: false,
      cssClass: 'editable-dropdown-cell',
      width: '14%',
      lookup: { dataSource: this.statusItems, displayExpr: 'value', valueExpr: 'id' },
      allowSorting: true,
    });
  }

  // width intentionally omitted in uploaded column — allows this column to stretch and fill remaining space
  // after fixed-% columns (selection, thumbnailPath, name, version, status) and
  // the fixed-px showHidePreviousVersions (200px) are laid out, preventing the
  // "Show Previous Versions" button text from wrapping at higher zoom levels or on smaller screens.
  get uploaded(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'activeVersion.uploadedAt',
      dataType: 'date',
      width: 'calc(44% - 370px)', // 44% is the combined width of the other percentage-based columns; 370px is the combined width of the fixed-width columns  
      format: getDateFormatter(false, this.translocoService.getActiveLang()),
      caption: this.translocoService.translate('modelsFeature.newModelList.uploaded'),
      cssClass: 'read-only-cell',
      allowSorting: true,
    });
  }

  get showHidePreviousVersions(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'previousVersions',
      caption: '',
      cssClass: 'read-only-cell',
      width: '250px',
      allowResizing: false,
      customCellTemplate: {
        templateName: 'showHidePreviousVersionsCelltemplate',
        component: ShowHidePreviousVersionsCellTemplateComponent,
      },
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
