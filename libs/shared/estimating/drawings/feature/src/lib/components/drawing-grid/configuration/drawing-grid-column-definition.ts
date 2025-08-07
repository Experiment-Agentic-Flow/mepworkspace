import { Injectable, OnDestroy } from '@angular/core';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, StatusType } from '@hcworkspace/shared/estimating/drawings/model';
import {
  AIDetectionsCellTemplateComponent,
  HasAnnotationsCellTemplateComponent,
  ShowHidePreviousVersionsCellTemplateComponent,
  ThumbnailCellTemplateComponent,
} from '@hcworkspace/shared/estimating/drawings/ui';
import {
  MEPColumnOptions,
  createAsyncRule,
  createColumnOptions,
  createRequiredRule,
  getDateFormatter,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { ValidationCallbackData } from 'devextreme/common';
import { firstValueFrom, of } from 'rxjs';
import { map, takeWhile } from 'rxjs/operators';
import { ScaleSelectCellTemplateComponent } from '../templates/scale-select-template/scale-select-cell-template.component';

@Injectable()
export class DrawingGridColumnDefinition implements OnDestroy {
  isAlive = true;
  drawings: Drawing[];
  statusItems = [
    {
      id: StatusType.None,
      value: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.none'),
    },
    {
      id: StatusType.InProgress,
      value: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.inProgress'),
    },
    {
      id: StatusType.Complete,
      value: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.complete'),
    },
    {
      id: StatusType.NewVersion,
      value: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.newVersion'),
    },
  ];

  constructor(
    private translocoService: TranslocoService,
    private drawingsService: DrawingsService,
    private drawingsFacade: DrawingsFacade
  ) {
    this.drawingsFacade.allActiveDrawings$.pipe(takeWhile(() => this.isAlive)).subscribe((drawings) => {
      this.drawings = drawings;
    });
  }

  get highlighter(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'highlighter',
      dataType: 'string',
      cssClass: 'read-only-cell',
      width: '1%',
    });
  }

  get selection(): MEPColumnOptions {
    return <Partial<MEPColumnOptions>>{
      type: 'selection',
      width: '3%',
      headerCellTemplate: 'multiSelection',
      cssClass: 'large-checkbox',
    };
  }

  get thumbnailPath(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'thumbnailPath',
      cssClass: 'read-only-cell',
      width: '12%',
      customCellTemplate: {
        templateName: 'drawingThumbnailTemplate',
        component: ThumbnailCellTemplateComponent,
      },
      allowSorting: false,
    });
  }

  get numberText(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'numberText',
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.numberText'),
      cssClass: 'read-only-cell',
      sortOrder: 'asc',
      sortingMethod: this.sortingMethod,
      allowSorting: true,
      allowEditing: true,
      allowSearch: true,
      width: '6%',
      validationRules: [
        createAsyncRule({
          type: 'async',
          message: this.translocoService.translate('drawingsFeature.newDrawingList.uniqueNameValidation'),
          reevaluate: false,
          validationCallback: this.validateUniqueName.bind(this),
        }),
      ],
      calculateCellValue: (rowData) =>
        rowData?.numberText?.length > 250 ? rowData?.numberText.substr(0, 250) : rowData?.numberText,
    });
  }

  get name(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'name',
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.name'),
      cssClass: 'read-only-cell',
      sortOrder: 'asc',
      sortingMethod: this.sortingMethod,
      allowSorting: true,
      allowEditing: true,
      allowSearch: true,
      validationRules: [
        createRequiredRule({
          type: 'required',
          trim: true,
          message: this.translocoService.translate('drawingsFeature.newDrawingList.drawingNameRequired'),
        }),
        createAsyncRule({
          type: 'async',
          message: this.translocoService.translate('drawingsFeature.newDrawingList.uniqueNameValidation'),
          reevaluate: false,
          validationCallback: this.validateUniqueName.bind(this),
        }),
      ],
      width: '15%',
      calculateCellValue: (rowData) => (rowData?.name?.length > 250 ? rowData?.name.substr(0, 250) : rowData?.name),
    });
  }

  get versionText(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'versionText',
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.versionText'),
      cssClass: 'read-only-cell',
      sortOrder: 'asc',
      sortingMethod: this.sortingMethod,
      allowSorting: true,
      allowEditing: true,
      allowSearch: true,
      width: '6%',
      calculateCellValue: (rowData: Drawing) => {
        // versionNumber may be undefined (old drawings) and versionText might be undefined or blank.  In either case, generate default "V1"
        let versionText = rowData?.versionText;
        if (!versionText) {
          versionText = this.formatVersionText(rowData?.versionNumber ?? 1);
        }

        return versionText;
      },
    });
  }

  get hasAnnotations(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'hasAnnotations',
      cssClass: 'read-only-cell',
      width: '4%',
      customCellTemplate: {
        templateName: 'hasAnnotationsCelltemplate',
        component: HasAnnotationsCellTemplateComponent,
      },
      allowSorting: false,
    });
  }
  get hasAIDetections(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'hasPendingAIDetection',
      cssClass: 'read-only-cell',
      width: '4%',
      customCellTemplate: {
        templateName: 'hasAIDetectionsCelltemplate',
        component: AIDetectionsCellTemplateComponent,
      },
      allowSorting: false,
    });
  }

  get status(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'status',
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.status'),
      allowEditing: true,
      showEditorAlways: false,
      cssClass: 'editable-dropdown-cell',
      width: '10%',
      lookup: {
        dataSource: (options) => {
          return this.setStatusItems(options.data);
        },
        displayExpr: 'value',
        valueExpr: 'id',
      },
      allowSorting: true,
    });
  }

  get scale(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'scaleId',
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.scale'),
      customCellTemplate: {
        templateName: 'scaleSelectTemplate',
        component: ScaleSelectCellTemplateComponent,
      },
      allowSorting: true,
      width: '10%',
    });
  }

  get uploaded(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'createdDate',
      dataType: 'date',
      format: getDateFormatter(false, this.translocoService.getActiveLang()),
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.uploaded'),
      cssClass: 'read-only-cell',
      width: '10%',
      allowSorting: true,
    });
  }

  get showHidePreviousVersions(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'previousVersions',
      caption: '',
      cssClass: 'read-only-cell',
      width: '16%',
      customCellTemplate: {
        templateName: 'showHidePreviousVersionsCelltemplate',
        component: ShowHidePreviousVersionsCellTemplateComponent,
      },
    });
  }

  get blank1(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'blank1',
      dataType: 'string',
      cssClass: 'read-only-cell',
      width: '1%',
    });
  }

  sortingMethod(value1, value2) {
    if (!value1 && value2) return -1;
    if (!value1 && !value2) return 0;
    if (value1 && !value2) return 1;
    // Determines whether two strings are equivalent in the current locale
    return value1.localeCompare(value2, undefined, { numeric: true, sensitivity: 'base' });
  }

  validateUniqueName(event: ValidationCallbackData): Promise<boolean> {
    const drawing = this.drawings.find((x) => x.id === event.data.id);

    let newName = event.data?.name;
    let newNumberText = event.data?.numberText;

    if (event.column.dataField === 'name') {
      newName = event.value;

      if (drawing.name === event.value) {
        return firstValueFrom(of(true));
      }
    }
    if (event.column.dataField === 'numberText') {
      newNumberText = event.value;

      if (drawing.numberText === event.value) {
        return firstValueFrom(of(true));
      }
    }

    return firstValueFrom(
      this.drawingsService
        .drawingNameAndNumberExists(event.data.estimateId, event.data.id, newName, newNumberText)
        .pipe(map((result) => !result))
    );
  }

  formatVersionText(versionNumber: number): string {
    return this.translocoService.translate('drawingsFeature.newDrawingList.versionTextFormat', {
      versionNumber: versionNumber,
    });
  }

  setStatusItems(data) {
    if (!!data && data?.status !== StatusType.NewVersion) {
      return this.statusItems.filter((x) => x.id !== StatusType.NewVersion);
    }
    return this.statusItems;
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
