import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { StylesFacade } from '@hcworkspace/shared/styles/data-access';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { StylesOverviewGridConfig } from './configuration/styles-overview-grid.config';
import { TranslocoService } from '@ngneat/transloco';
import { Style } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-styles-overview',
  templateUrl: './styles-overview.component.html',
  styleUrls: ['./styles-overview.component.scss']
})
export class StylesOverviewComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  
  alive = true;
  gridOptions: MEPGridOptions;
  isStylesLoaded$: Observable<boolean>;
  isPopupVisible$: Observable<boolean>;
  isStyleSaving$: Observable<boolean>;
  isNewStyle: boolean;

  menuItemDisabled$: Observable<boolean>;
  selectionChangedRaised = false;
  styleViewModel: Style;

  constructor(
    private stylesFacade: StylesFacade,
    private stylesGridConfig: StylesOverviewGridConfig,
    private translocoService: TranslocoService
  ) {
    this.stylesFacade.clearSelectedStyle();
    this.configureGridOptions();
  }

  ngOnInit(): void {
    this.isStylesLoaded$ = this.stylesFacade.isStylesLoaded$;
    this.isStyleSaving$ = this.stylesFacade.isStyleSaving$;
    this.isPopupVisible$ = this.stylesFacade.isPopupVisible$;
    this.menuItemDisabled$ = this.stylesFacade.menuItemDisabled$;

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
    this.gridOptions.onRowClick = this.onRowClick;
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
  }

  onToolbarPreparing(e) {
    const { items } = e.toolbarOptions;
    const index = items.findIndex(item => item.name === 'searchPanel');
    items[index].location = 'before';

    items.unshift(
      {
        location: 'after',
        template: 'editAction',
        disableItem$: this.menuItemDisabled$,
        tooltipText: this.translocoService.translate('stylesFeature.style.edit'),
        itemClicked: (_) => this.editStyle()
      },
      {
        location: 'after',
        template: 'createAction',
        text: this.translocoService.translate('stylesFeature.style.createStyle'),
        itemClicked: (_) => this.createStyle()
      });
  }

  onRowClick = (event) => {
    if (!this.selectionChangedRaised) {
      const dataGrid = event.component;
      const keys = dataGrid.getSelectedRowKeys();
      dataGrid.deselectRows(keys);
    }
    this.selectionChangedRaised = false;
  }

  onSelectionChanged(event) {
    this.selectionChangedRaised = true;
    if (event.selectedRowsData.length && event.selectedRowsData[0].id !== 'default') {
      this.stylesFacade.setSelectedStyle(event.selectedRowsData[0].id);
    } else {
      this.stylesFacade.clearSelectedStyle();
    }
  }
  
  createStyle() {
    this.isNewStyle = true;
    this.styleViewModel = null;
    this.stylesFacade.toggleCreateStyleDialog(true);
  }

  editStyle() {
    this.isNewStyle = false;
    this.styleViewModel = { ...this.mepGrid.dxGrid.selectedRowKeys[0] };
    this.stylesFacade.toggleCreateStyleDialog(true);
  }

  onCreateStyleCanceled() {
    this.stylesFacade.toggleCreateStyleDialog(false);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
