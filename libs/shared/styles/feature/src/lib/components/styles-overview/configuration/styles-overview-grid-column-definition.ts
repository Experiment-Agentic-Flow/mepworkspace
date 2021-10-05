import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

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
    width: '10%',
    allowSorting: true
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
    width: '15%',
    allowSorting: true
  });

  lineColor = createColumnOptions({
    dataField: 'lineColor',
    caption: this.translocoService.translate('stylesFeature.stylesList.lineColor'),
    cssClass: 'read-only-cell',
    width: '10%',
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
    allowSorting: true
  });

  highlighterWidth = createColumnOptions({
    dataField: 'highlighterWidth',
    caption: this.translocoService.translate('stylesFeature.stylesList.highlighterWidth'),
    cssClass: 'read-only-cell',
    width: '12%',
    allowSorting: true
  });

}
