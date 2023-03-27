import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FabricExtensionsService } from '@hcworkspace/shared/canvas-framework/util';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style, StyleLevel } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { StateService } from '../../application-services/state.service';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultCustomButtonToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { take, takeWhile } from 'rxjs/operators';
import { scopeName } from '../../transloco.scope';
import { StylesOverviewGridConfig } from './configuration/styles-overview-grid.config';

@Component({
  selector: 'mep-styles-overview',
  templateUrl: './styles-overview.component.html',
  styleUrls: ['./styles-overview.component.scss'],
})
export class StylesOverviewComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Input() isJobStyleLevelVisible: boolean;

  alive = true;
  gridOptions: MEPGridOptions;
  isStylesLoaded$: Observable<boolean>;
  isPopupVisible$: Observable<boolean>;
  isStyleSaving$: Observable<boolean>;
  isIndustrySelectionEnabled$: Observable<boolean>;

  menuItemDisabled$: Observable<boolean>;
  selectionChangedRaised = false;
  style: Style;
  companyStyles: Style[];
  jobStyles: Style[];
  styleTitle = '';
  isDuplicateStyle = false;
  activeTab: StyleLevel;
  tabs: any[];
  estimateId: string;

  private isIndustrySelectionEnabled: boolean;

  constructor(
    private stylesFacade: StylesFacade,
    private stylesGridConfig: StylesOverviewGridConfig,
    private translocoService: TranslocoService,
    private dialogService: MepDialogService,
    private fabricExtensionsService: FabricExtensionsService,
    private stateService: StateService
  ) {
    this.stylesFacade.clearSelectedStyle();
    this.stylesFacade.toggleCreateStyleDialog(false);
    this.configureGridOptions();
    this.fabricExtensionsService.initialize();
  }

  ngOnInit(): void {
    this.isStylesLoaded$ = this.stylesFacade.isStylesLoaded$;
    this.isStyleSaving$ = this.stylesFacade.isStyleSaving$;
    this.isPopupVisible$ = this.stylesFacade.isPopupVisible$;
    this.menuItemDisabled$ = this.stylesFacade.menuItemDisabled$;
    this.isIndustrySelectionEnabled$ = this.stateService.isIndustrySelectionEnabled$;

    this.stateService.estimateId$
      .pipe(takeWhile(() => this.alive))
      .subscribe((estimateId) => (this.estimateId = estimateId));

    this.isIndustrySelectionEnabled$
      .pipe(take(1))
      .subscribe((isIndustrySelectionEnabled) => (this.isIndustrySelectionEnabled = isIndustrySelectionEnabled));

    this.setupStyleTabs(
      this.isJobStyleLevelVisible && this.isIndustrySelectionEnabled ? StyleLevel.Job : StyleLevel.Company
    );

    this.stylesFacade.companyStyles$.pipe(takeWhile(() => this.alive)).subscribe((styles) => {
      this.companyStyles = styles;
      this.setupDataSource(StyleLevel.Company);
    });

    this.stylesFacade.jobStyles$
      .pipe(takeWhile(() => this.alive && this.activeTab === StyleLevel.Job))
      .subscribe((styles) => {
        this.jobStyles = styles;
        this.setupDataSource(StyleLevel.Job);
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
    this.removeIndustriesGridColumn();
    this.gridOptions.onToolbarPreparing = (event) => this.onToolbarPreparing(event);
    this.gridOptions.onRowClick = this.onRowClick;
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
  }

  onToolbarPreparing(e) {
    const { items } = e.toolbarOptions;
    const index = items.findIndex((item) => item.name === 'searchPanel');
    items[index].location = 'before';

    items.unshift(
      {
        location: 'after',
        template: 'deleteAction',
        disableItem$: this.menuItemDisabled$,
        tooltipText: this.translocoService.translate('deleteButton'),
        itemClicked: (_) => this.deleteStyle(),
      },
      {
        location: 'after',
        template: 'editAction',
        disableItem$: this.menuItemDisabled$,
        tooltipText: this.translocoService.translate(`${scopeName}.style.edit`),
        itemClicked: (_) => this.editStyle(),
      },
      {
        ...defaultCustomButtonToolbarItem,
        location: 'after',
        templateCssClass: 'ticons ticons-file_copy action-icon',
        iconOnly: true,
        disableItem$: this.menuItemDisabled$,
        tooltipText: this.translocoService.translate(`${scopeName}.style.duplicate`),
        itemClicked: (_) => this.duplicateStyle(),
      },
      {
        location: 'after',
        template: 'createAction',
        text: this.translocoService.translate(`${scopeName}.style.createStyle`),
        itemClicked: (_) => this.createStyle(),
      }
    );
  }

  onRowClick = (event) => {
    if (!this.selectionChangedRaised) {
      const dataGrid = event.component;
      const keys = dataGrid.getSelectedRowKeys();
      dataGrid.deselectRows(keys);
    }
    this.selectionChangedRaised = false;
  };

  onSelectionChanged(event) {
    this.selectionChangedRaised = true;
    if (event.selectedRowsData.length && event.selectedRowsData[0].id !== 'default') {
      this.stylesFacade.setSelectedStyle(event.selectedRowsData[0].id);
    } else {
      this.stylesFacade.clearSelectedStyle();
    }
  }

  onTabChange(event) {
    this.activeTab = event.detail;
    this.setupDataSource(this.activeTab);
  }

  createStyle() {
    this.style = null;
    this.isDuplicateStyle = false;
    this.styleTitle = this.translocoService.translate(`${scopeName}.style.createStyle`);
    this.stylesFacade.toggleCreateStyleDialog(true);
  }

  editStyle() {
    this.style = { ...this.mepGrid.dxGrid.selectedRowKeys[0] };
    this.isDuplicateStyle = false;
    this.styleTitle = this.translocoService.translate(`${scopeName}.style.editStyle`);
    this.stylesFacade.toggleCreateStyleDialog(true);
  }

  duplicateStyle() {
    this.style = { ...this.mepGrid.dxGrid.selectedRowKeys[0] };
    this.style.name = '';
    this.style.id = null;
    this.isDuplicateStyle = true;
    this.styleTitle = this.translocoService.translate(`${scopeName}.style.duplicateStyle`);
    this.stylesFacade.toggleCreateStyleDialog(true);
  }

  onCreateStyleCanceled() {
    this.stylesFacade.toggleCreateStyleDialog(false);
  }

  deleteStyle() {
    const deleteCompanyStyleDescription = this.isIndustrySelectionEnabled
      ? `${scopeName}.style.deleteCompanyStyleDescriptionDiffStylesOn`
      : `${scopeName}.style.deleteCompanyStyleDescriptionDiffStylesOff`;
    const deleteJobStyleDescription = `${scopeName}.style.deleteJobStyleDescription`;
    const deleteStyleDescription = this.activeTab === StyleLevel.Job ? deleteJobStyleDescription : deleteCompanyStyleDescription;

    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate('permanentlyDeleteItem'),
      message: this.translocoService.translate(deleteStyleDescription),
      primaryButtonText: this.translocoService.translate('yesDelete'),
      secondaryButtonText: this.translocoService.translate('cancelButton'),
      dialogWidth: '307px'
    });

    const result = this.dialogService.customDialog(dialogOptions);
    result.afterClosed$.subscribe((deleteConfirmed) => {
      if (deleteConfirmed) {
        this.stylesFacade.deleteStyle();
        this.mepGrid.dxGrid?.instance?.deselectAll();
      }
    });
  }

  private removeIndustriesGridColumn() {
    this.stateService.isIndustrySelectionEnabled$
      .pipe(takeWhile(() => this.alive))
      .subscribe((isIndustrySelectionEnabled) => {
        if (!isIndustrySelectionEnabled) {
          this.gridOptions.columns = this.gridOptions.columns.filter((column) => column.dataField !== 'industries');
        }
      });
  }

  private setupStyleTabs(styleLevel: StyleLevel) {
    this.activeTab = styleLevel;
    switch (styleLevel) {
      case StyleLevel.Job:
        this.stylesFacade.loadJobStyles(this.estimateId);
        this.tabs = [
          {
            id: StyleLevel.Job,
            label: this.translocoService.translate(`${scopeName}.style.job`),
            active: true,
          },
          {
            id: StyleLevel.Company,
            label: this.translocoService.translate(`${scopeName}.style.company`),
          },
        ];
        break;
      case StyleLevel.Company:
        this.tabs = [
          {
            id: StyleLevel.Company,
            label: this.translocoService.translate(`${scopeName}.style.company`),
            active: true,
          },
        ];
        break;
    }
  }

  private setupDataSource(styleLevel: StyleLevel) {
    switch (styleLevel) {
      case StyleLevel.Job:
        this.gridOptions.dataSource = this.jobStyles;
        break;
      case StyleLevel.Company:
        this.gridOptions.dataSource = this.companyStyles;
        break;
    }
  }

  get StyleLevel() {
    return StyleLevel;
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
