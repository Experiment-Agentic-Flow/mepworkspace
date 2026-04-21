import { Injectable } from '@angular/core';
import { DrawingGridColumnDefinition } from '@hcworkspace/shared/estimating/drawings/feature';
import { ScalesWithoutDropdownCellTemplateComponent, DrawingFullNameCellTemplateComponent } from '@hcworkspace/shared/estimating/drawings/ui';
import { createGridOptions, createToolbarOptions, MEPColumnOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Injectable()
export class CompareDrawingsListGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: DrawingGridColumnDefinition, private translocoService: TranslocoService) {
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
      toolbarOptions: createToolbarOptions()
    });

  }

  getGridOptions() {
    return this.options;
  }

  getColumns(): MEPColumnOptions[] {
    const name = {
      ...this.columnDefinitions.name,
      width: '60%',
      sortOrder: undefined,
      customCellTemplate: {
        templateName: 'drawingFullNameCellTemplate',
        component: DrawingFullNameCellTemplateComponent,
      }
    };
    const scale = {
      ...this.columnDefinitions.scale,
      dataField: 'scale',
      allowEditing: false,
      showEditorAlways: false,
      cssClass: '',
      lookup: {},
      allowSorting: false,
      width: '15%',
      customCellTemplate: {
        templateName: 'scalesWithoutDropdownCellTemplate',
        component: ScalesWithoutDropdownCellTemplateComponent,
      },
    };
    const hasAnnotations = { ...this.columnDefinitions.hasAnnotations, width: '10%' };
    const uploaded = { ...this.columnDefinitions.uploaded, width: '15%' };
    return [name, scale, hasAnnotations, uploaded];
  }
}
