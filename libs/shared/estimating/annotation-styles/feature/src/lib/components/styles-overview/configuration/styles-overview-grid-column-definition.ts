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
    width: '20%',
    minWidth: 150,
    allowSorting: true,
    sortOrder: 'asc',
    allowSearch: true,
  });

  industries = createColumnOptions({
    dataField: 'industries',
    caption: this.translocoService.translate('stylesFeature.style.industry'),
    cssClass: 'read-only-cell',
    width: '20%',
    minWidth: 100,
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
    allowSorting: true,
  });

  strokeWidth = createColumnOptions({
    dataField: 'strokeWidth',
    caption: this.translocoService.translate('stylesFeature.stylesList.strokeWidth'),
    cssClass: 'read-only-cell',
    allowSorting: true,
  });

  lineStyle = createColumnOptions({
    dataField: 'lineColor',
    caption: this.translocoService.translate('stylesFeature.stylesList.linePattern'),
    cssClass: 'read-only-cell',
    customCellTemplate: {
      templateName: 'linePreviewTemplate',
      component: LinePreviewTemplateComponent,
    },
    allowSorting: false,
  });

  highlighterColor = createColumnOptions({
    dataField: 'highlighterColor',
    caption: this.translocoService.translate('stylesFeature.stylesList.highlighterColor'),
    cssClass: 'read-only-cell',
    customCellTemplate: {
      templateName: 'linePreviewTemplate',
      component: LinePreviewTemplateComponent,
    },
    allowSorting: false,
  });

  highlighterWidth = createColumnOptions({
    dataField: 'highlighterWidth',
    caption: this.translocoService.translate('stylesFeature.stylesList.highlighterWidth'),
    cssClass: 'read-only-cell',
    allowSorting: true,
  });
}
