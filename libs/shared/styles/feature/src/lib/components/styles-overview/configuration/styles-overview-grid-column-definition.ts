import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import {LinePreviewTemplateComponent} from './templates/line-preview-template/line-preview-template.component';
import {PointStyleTemplateComponent} from './templates/point-style-template/point-style-template.component';

@Injectable({
  providedIn: 'root'
})
export class StylesOverviewGridColumnDefinition {
  constructor(private translocoService: TranslocoService) { }

  name = createColumnOptions({
    dataField: 'name',
    caption: this.translocoService.translate('stylesFeature.stylesList.name'),
    cssClass: 'read-only-cell',
    width: '20%',
    allowSorting: true,
    sortOrder: 'asc',
    allowSearch: true
  });

  pointStyle = createColumnOptions({
    dataField: 'pointStyle',
    caption: this.translocoService.translate('stylesFeature.stylesList.pointStyle'),
    cssClass: 'read-only-cell',
    width: '7%',
    customCellTemplate: {
      templateName: 'pointStyleTemplate',
      component: PointStyleTemplateComponent
    },
    allowSorting: false
  });

  pointSize = createColumnOptions({
    dataField: 'pointSize',
    caption: this.translocoService.translate('stylesFeature.stylesList.pointSize'),
    cssClass: 'read-only-cell',
    width: '10%',
    allowSorting: true
  });

  strokeWidth = createColumnOptions({
    dataField: 'strokeWidth',
    caption: this.translocoService.translate('stylesFeature.stylesList.strokeWidth'),
    cssClass: 'read-only-cell',
    width: '10%',
    allowSorting: true
  });

  lineColor = createColumnOptions({
    dataField: 'lineColor',
    caption: this.translocoService.translate('stylesFeature.stylesList.lineColor'),
    cssClass: 'read-only-cell',
    width: '10%',
    customCellTemplate: {
      templateName: 'linePreviewTemplate',
      component: LinePreviewTemplateComponent
    },
    allowSorting: true
  });

  linePattern = createColumnOptions({
    dataField: 'linePattern',
    caption: this.translocoService.translate('stylesFeature.stylesList.linePattern'),
    cssClass: 'read-only-cell',
    width: '10%',
    allowSorting: true
  });

  highlighterColor = createColumnOptions({
    dataField: 'highlighterColor',
    caption: this.translocoService.translate('stylesFeature.stylesList.highlighterColor'),
    cssClass: 'read-only-cell',
    width: '13%',
    customCellTemplate: {
      templateName: 'linePreviewTemplate',
      component: LinePreviewTemplateComponent
    },
    allowSorting: true
  });

  highlighterWidth = createColumnOptions({
    dataField: 'highlighterWidth',
    caption: this.translocoService.translate('stylesFeature.stylesList.highlighterWidth'),
    cssClass: 'read-only-cell',
    width: '12%',
    allowSorting: true
  });

  fillColor = createColumnOptions({
    dataField: 'fillColor',
    visible: false
  })

  pointColor = createColumnOptions({
    dataField: 'pointColor',
    visible: false
  })

}
