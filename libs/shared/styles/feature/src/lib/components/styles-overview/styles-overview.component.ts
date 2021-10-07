import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { StylesFacade } from '@hcworkspace/shared/styles/data-access';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { StylesOverviewGridConfig } from './configuration/styles-overview-grid.config';
import { TranslocoService } from '@ngneat/transloco';
import { Style } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-styles-overview',
  templateUrl: './styles-overview.component.html',
  styleUrls: ['./styles-overview.component.scss']
})
export class StylesOverviewComponent implements OnInit {
  alive = true;
  gridOptions: MEPGridOptions;
  isStylesLoaded$: Observable<boolean>;
  isPopupVisible$: Observable<boolean>;
  isStyleSaving$: Observable<boolean>;

  constructor(
    private stylesFacade: StylesFacade,
    private stylesGridConfig: StylesOverviewGridConfig,
    private translocoService: TranslocoService
  ) {
    this.configureGridOptions();
  }

  ngOnInit(): void {
    this.isStylesLoaded$ = this.stylesFacade.isStylesLoaded$;
    this.isStyleSaving$ = this.stylesFacade.isStyleSaving$;
    this.isPopupVisible$ = this.stylesFacade.isPopupVisible$;
    this.stylesFacade.loadStyles();
    this.stylesFacade.styles$.pipe(takeWhile(() => this.alive)).subscribe(allStyles => {
      this.gridOptions.dataSource = allStyles
    });
  }

  private configureGridOptions() {
    this.gridOptions = this.stylesGridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = 'single';
    this.gridOptions.wordWrapEnabled = false;
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.searchPanel = {
      visible: true,
      width: 240,
      placeholder: this.translocoService.translate('stylesFeature.stylesList.search'),
    };
    this.gridOptions.onToolbarPreparing = (event) => this.onToolbarPreparing(event);
  }

  onToolbarPreparing(e) {
    const { items } = e.toolbarOptions;
    const index = items.findIndex(item => item.name === 'searchPanel');
    items[index].location = 'before';

    items.unshift(
      {
        location: 'after',
        template: 'createAction',
        text: this.translocoService.translate('stylesFeature.style.createStyle'),
        itemClicked: (_) => this.createStyle()
      });
  }

  createStyle() {
    this.stylesFacade.toggleCreateStyleDialog(true);
  }

  onCreateStyleCanceled() {
    this.stylesFacade.toggleCreateStyleDialog(false);
  }

  ngOnDestroy() {
    this.alive = false;
  }

  onStyleCreated(style) {
    const createStyle: Style = {
      id: null,
      name: style.name,
      pointSize: style.pointSize,
      pointStyle: style.pointStyle.name,
      linePattern: style.linePattern.name,
      pointText: style.pointText,
      highlighterWidth: style.highlighterWidth,
      strokeWidth: style.strokeWidth,
      transparency: style.transparency,
      fillColor: style.fillColor,
      highlighterColor: style.highlighterColor,
      lineColor: style.lineColor,
      pointColor: style.pointColor
    };
    this.stylesFacade.createStyle(createStyle);
  }

}
