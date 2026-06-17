import { Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import {
  DrawingFullNameCellTemplateComponent,
  HasAnnotationsCellTemplateComponent,
  ScalesWithoutDropdownCellTemplateComponent,
} from '@hcworkspace/shared/estimating/drawings/ui';
import {
  createColumnOptions,
  createGridOptions,
  createToolbarOptions,
  getDateFormatter,
  MEPColumnOptions,
  MEPGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Injectable()
export class CompareDrawingsListGridConfig {
  options: MEPGridOptions;

  drawings: Drawing[];

  constructor(
    private translocoService: TranslocoService,
    private drawingsFacade: DrawingsFacade
  ) {
    this.drawingsFacade.allActiveDrawings$.pipe(takeUntilDestroyed()).subscribe((drawings) => {
      this.drawings = drawings;
    });

    this.options = createGridOptions({
      keyExpr: 'id',
      columns: this.getColumns(),
      width: '100%',
      height: '100%',
      showBorders: true,
      showColumnLines: false,
      showRowLines: true,
      hoverStateEnabled: true,
      selection: { mode: 'single' },
      editing: { allowUpdating: false },
      noDataText: this.translocoService.translate('sharedDrawingCompareFeature.setup.noDrawings'),
      toolbarOptions: createToolbarOptions(),
    });
  }

  getGridOptions() {
    return this.options;
  }

  getColumns(): MEPColumnOptions[] {
    const name = createColumnOptions({
      dataField: 'name',
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.name'),
      cssClass: 'read-only-cell',
      sortingMethod: this.sortingMethod,
      allowSorting: true,
      allowSearch: true,
      width: '60%',
      minWidth: 40,
      sortOrder: undefined,
      customCellTemplate: {
        templateName: 'drawingFullNameCellTemplate',
        component: DrawingFullNameCellTemplateComponent,
      },
    });

    const scale = createColumnOptions({
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.scale'),
      dataField: 'scale',
      showEditorAlways: false,
      cssClass: '',
      lookup: {},
      allowSorting: false,
      width: '15%',
      minWidth: 40,
      customCellTemplate: {
        templateName: 'scalesWithoutDropdownCellTemplate',
        component: ScalesWithoutDropdownCellTemplateComponent,
      },
    });

    const hasAnnotations = createColumnOptions({
      dataField: 'hasAnnotations',
      cssClass: 'read-only-cell',
      allowResizing: false,
      customCellTemplate: {
        templateName: 'hasAnnotationsCelltemplate',
        component: HasAnnotationsCellTemplateComponent,
      },
      allowSorting: false,
      width: '10%',
    });

    const uploaded = createColumnOptions({
      dataField: 'createdDate',
      dataType: 'date',
      format: getDateFormatter(false, this.translocoService.getActiveLang()),
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.uploaded'),
      cssClass: 'read-only-cell',
      allowSorting: true,
      width: '15%',
      minWidth: 40,
    });

    return [name, scale, hasAnnotations, uploaded];
  }

  sortingMethod(value1, value2) {
    if (!value1 && value2) return -1;
    if (!value1 && !value2) return 0;
    if (value1 && !value2) return 1;
    // Determines whether two strings are equivalent in the current locale
    return value1.localeCompare(value2, undefined, { numeric: true, sensitivity: 'base' });
  }
}
