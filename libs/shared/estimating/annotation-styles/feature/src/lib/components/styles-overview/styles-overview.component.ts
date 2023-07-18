import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { PopupType, Style, StyleLevel } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultCustomButtonToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Observable } from 'rxjs';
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

  alive = true;
  gridOptions: MEPGridOptions;
  isStylesLoaded$: Observable<boolean>;
  isStyleSaving$: Observable<boolean>;
  activePopupType: PopupType;

  menuItemDisabled$: Observable<boolean>;
  selectionChangedRaised = false;
  style: Style;
  companyStyles: Style[];
  jobStyles: Style[];
  styleTitle = '';
  isDuplicateStyle = false;
  activeTab: StyleLevel;
  tabs: any[];
  isAddCompanyStylesHidden$ = new BehaviorSubject(true);

  constructor(
    private stylesFacade: StylesFacade,
    private stylesGridConfig: StylesOverviewGridConfig,
    private translocoService: TranslocoService,
    private dialogService: MepDialogService
  ) {
    this.stylesFacade.clearSelectedStyle();
    this.stylesFacade.forceClosingPopupDialogs();
    this.configureGridOptions();
  }

  ngOnInit(): void {
    this.isStylesLoaded$ = this.stylesFacade.isStylesLoaded$;
    this.isStyleSaving$ = this.stylesFacade.isStyleSaving$;
    this.stylesFacade.activePopupType$.pipe(takeWhile(() => this.alive)).subscribe((activePopupType) => {
      this.activePopupType = activePopupType;
    });
    this.menuItemDisabled$ = this.stylesFacade.menuItemDisabled$;

    this.stylesFacade.jobStyles$
      .pipe(take(1))
      .subscribe((styles) => this.setupStyleTabs(styles.length > 0 ? StyleLevel.Job : StyleLevel.Company));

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
        template: 'secondaryButtonAction',
        text: this.translocoService.translate(`${scopeName}.style.addCompanyStyles`),
        itemClicked: (_) => this.addCompanyStyles(),
        hideItem$: this.isAddCompanyStylesHidden$,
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

  onTabChange(tab) {
    this.activeTab = tab.id;
    this.setupDataSource(this.activeTab);
  }

  createStyle() {
    this.style = null;
    this.isDuplicateStyle = false;
    this.styleTitle = this.translocoService.translate(`${scopeName}.style.createStyle`);
    this.stylesFacade.toggleCreateStyleDialog();
  }

  editStyle() {
    this.style = { ...this.mepGrid.dxGrid.selectedRowKeys[0] };
    this.isDuplicateStyle = false;
    this.styleTitle = this.translocoService.translate(`${scopeName}.style.editStyle`);
    this.stylesFacade.toggleCreateStyleDialog();
  }

  duplicateStyle() {
    this.style = { ...this.mepGrid.dxGrid.selectedRowKeys[0] };
    this.style.name = '';
    this.style.id = null;
    this.isDuplicateStyle = true;
    this.styleTitle = this.translocoService.translate(`${scopeName}.style.duplicateStyle`);
    this.stylesFacade.toggleCreateStyleDialog();
  }

  onCreateStyleCanceled() {
    this.stylesFacade.toggleCreateStyleDialog();
  }

  addCompanyStyles() {
    this.stylesFacade.toggleAddCompanyStylesDialog();
    this.styleTitle = this.translocoService.translate(`${scopeName}.style.addCompanyStyles`);
  }

  onAddCompanyStylesCanceled() {
    this.stylesFacade.toggleAddCompanyStylesDialog();
  }

  deleteStyle() {
    const deleteCompanyStyleDescription = `${scopeName}.style.deleteCompanyStyleDescription`;
    const deleteJobStyleDescription = `${scopeName}.style.deleteJobStyleDescription`;
    const deleteStyleDescription =
      this.activeTab === StyleLevel.Job ? deleteJobStyleDescription : deleteCompanyStyleDescription;

    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate('permanentlyDeleteItem'),
      message: this.translocoService.translate(deleteStyleDescription),
      primaryButtonText: this.translocoService.translate('yesDelete'),
      secondaryButtonText: this.translocoService.translate('cancelButton'),
      dialogWidth: '307px',
    });

    const result = this.dialogService.customDialog(dialogOptions);
    result.afterClosed$.subscribe((deleteConfirmed) => {
      if (deleteConfirmed) {
        this.activeTab === StyleLevel.Job ? this.stylesFacade.deleteJobStyle() : this.stylesFacade.deleteCompanyStyle();
        this.mepGrid.dxGrid?.instance?.deselectAll();
      }
    });
  }

  private setupStyleTabs(styleLevel: StyleLevel) {
    this.activeTab = styleLevel;
    switch (styleLevel) {
      case StyleLevel.Job:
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
        this.isAddCompanyStylesHidden$.next(false);
        this.gridOptions.dataSource = this.jobStyles;
        break;
      case StyleLevel.Company:
        this.isAddCompanyStylesHidden$.next(true);
        this.gridOptions.dataSource = this.companyStyles;
        break;
    }
  }

  get StyleLevel() {
    return StyleLevel;
  }

  get isCreateDialogPopup(){
    return this.activePopupType === PopupType.CreateDialog;
  }

  get isAddDialogPopup(){
    return this.activePopupType === PopupType.AddDialog;
  }

  ngOnDestroy() {
    this.alive = false;
    this.stylesFacade.forceClosingPopupDialogs();
  }
}
