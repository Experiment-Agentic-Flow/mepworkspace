import { Injectable } from '@angular/core';
import { LinePatternType } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { IndustriesApi } from '@hcworkspace/shared/estimating/industries/api';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { LinePreviewTemplateComponent } from './templates/line-preview-template/line-preview-template.component';
import { PointStyleTemplateComponent } from './templates/point-style-template/point-style-template.component';

@Injectable({
  providedIn: 'root',
})
export class StylesOverviewGridColumnDefinition {
  constructor(
    private translocoService: TranslocoService,
    private industriesApi: IndustriesApi
  ) {}

  name = createColumnOptions({
    dataField: 'name',
    caption: this.translocoService.translate('stylesFeature.stylesList.name'),
    cssClass: 'read-only-cell',
    width: '10%',
    allowSorting: true,
    sortOrder: 'asc',
    allowSearch: true,
  });

  industries = createColumnOptions({
    dataField: 'industries',
    caption: this.translocoService.translate('stylesFeature.style.industry'),
    cssClass: 'read-only-cell',
    width: '20%',
    allowSorting: true,
    sortOrder: 'asc',
    allowSearch: true,
    calculateCellValue: (rowData) =>
      rowData.industries
        ?.map(
          (industryKey) =>
            this.industriesApi.getIndustries().find((industry) => industry.type === industryKey)?.name || industryKey
        )
        .join(', '),
  });

  pointStyle = createColumnOptions({
    dataField: 'pointStyle',
    caption: this.translocoService.translate('stylesFeature.stylesList.pointStyle'),
    cssClass: 'read-only-cell',
    width: '7%',
    customCellTemplate: {
      templateName: 'pointStyleTemplate',
      component: PointStyleTemplateComponent,
    },
    allowSorting: false,
  });

  pointSize = createColumnOptions({
    dataField: 'pointSize',
    caption: this.translocoService.translate('stylesFeature.stylesList.pointSize'),
    cssClass: 'read-only-cell',
    width: '10%',
    allowSorting: true,
  });

  strokeWidth = createColumnOptions({
    dataField: 'strokeWidth',
    caption: this.translocoService.translate('stylesFeature.stylesList.strokeWidth'),
    cssClass: 'read-only-cell',
    width: '10%',
    allowSorting: true,
  });

  lineColor = createColumnOptions({
    dataField: 'lineColor',
    caption: this.translocoService.translate('stylesFeature.stylesList.lineColor'),
    cssClass: 'read-only-cell',
    width: '10%',
    customCellTemplate: {
      templateName: 'linePreviewTemplate',
      component: LinePreviewTemplateComponent,
    },
    allowSorting: true,
  });

  linePattern = createColumnOptions({
    dataField: 'linePattern',
    caption: this.translocoService.translate('stylesFeature.stylesList.linePattern'),
    cssClass: 'read-only-cell',
    width: '10%',
    allowSorting: true,
    calculateCellValue: (rowData) => {
      switch (rowData.linePattern) {
        case LinePatternType.Solid: {
          return `${this.translocoService.translate('stylesFeature.style.solid')}`;
        }
        case LinePatternType.Dashed: {
          return `${this.translocoService.translate('stylesFeature.style.dashed')}`;
        }
        case LinePatternType.Dotted: {
          return `${this.translocoService.translate('stylesFeature.style.dotted')}`;
        }
        case LinePatternType.DashDot: {
          return `${this.translocoService.translate('stylesFeature.style.dashDot')}`;
        }
      }
    },
  });

  highlighterColor = createColumnOptions({
    dataField: 'highlighterColor',
    caption: this.translocoService.translate('stylesFeature.stylesList.highlighterColor'),
    cssClass: 'read-only-cell',
    width: '13%',
    customCellTemplate: {
      templateName: 'linePreviewTemplate',
      component: LinePreviewTemplateComponent,
    },
    allowSorting: true,
  });

  highlighterWidth = createColumnOptions({
    dataField: 'highlighterWidth',
    caption: this.translocoService.translate('stylesFeature.stylesList.highlighterWidth'),
    cssClass: 'read-only-cell',
    width: '12%',
    allowSorting: true,
  });

  fillColor = createColumnOptions({
    dataField: 'fillColor',
    visible: false,
  });

  pointColor = createColumnOptions({
    dataField: 'pointColor',
    visible: false,
  });
}
