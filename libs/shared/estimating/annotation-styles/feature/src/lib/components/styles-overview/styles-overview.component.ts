import { Component, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { PopupType, Style, StyleLevel } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultCustomButtonToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@jsverse/transloco';
import { BehaviorSubject, firstValueFrom, Observable } from 'rxjs';
import { distinctUntilChanged, filter, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { featureScopeName } from '../../transloco.scope';
import { StylesOverviewGridConfig } from './configuration/styles-overview-grid.config';

@Component({
  selector: 'mep-styles-overview',
  templateUrl: './styles-overview.component.html',
  styleUrls: ['./styles-overview.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class StylesOverviewComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  alive = true;
  gridOptions: MEPGridOptions;
  isStylesLoaded$: Observable<boolean>;
  isStyleSaving$: Observable<boolean>;
  activePopupType$: Observable<PopupType>;

  menuItemDisabled$: Observable<boolean>;
  selectionChangedRaised = false;
  style: Style;
  companyStyles: Style[] = [];
  jobStyles: Style[] = [];
  styleTitle = '';
  isDuplicateStyle = false;
  activeTab: StyleLevel;
  tabs: any[] = [];
  isAddCompanyStylesHidden$ = new BehaviorSubject(true);

  constructor(
    private dialogService: MepDialogService,
    private stylesFacade: StylesFacade,
    private stylesGridConfig: StylesOverviewGridConfig,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {
    this.stylesFacade.clearSelectedStyle();
    this.stylesFacade.forceClosePopupDialogs();
  }

  ngOnInit(): void {
    this.isStylesLoaded$ = this.stylesFacade.isStylesLoaded$;
    this.isStyleSaving$ = this.stylesFacade.isStyleSaving$;
    this.activePopupType$ = this.stylesFacade.activePopupType$;
    this.menuItemDisabled$ = this.stylesFacade.menuItemDisabled$;

    this.configureGridOptions();

    this.stylesFacade.companyStyles$.pipe(takeWhile(() => this.alive)).subscribe((styles) => {
      this.companyStyles = styles;
      if (this.activeTab === StyleLevel.Company) {
        this.setupDataSource(this.activeTab);
      }
    });

    this.stateService.selectedEstimate$
      .pipe(
        distinctUntilChanged(),
        takeWhile(() => this.alive),
        filter((selectedEstimate) => Boolean(selectedEstimate))
      )
      .subscribe(async (selectedEstimate) => {
        const jobStyles = await firstValueFrom(this.stylesFacade.jobStyles$);

        if (jobStyles.length > 0 && jobStyles[0].jobId === selectedEstimate.id) {
          return;
        }

        this.stylesFacade.loadJobStyles(selectedEstimate.id, selectedEstimate.industry);
      });

    this.stylesFacade.jobStyles$.pipe(takeWhile(() => this.alive)).subscribe((styles) => {
      this.jobStyles = styles;
      const tabLevel = this.jobStyles.length > 0 ? StyleLevel.Job : StyleLevel.Company;
      this.setupStyleTabs(tabLevel);
      this.setupDataSource(this.activeTab);
    });
  }

  private configureGridOptions() {
    this.gridOptions = this.stylesGridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = 'single';
    this.gridOptions.wordWrapEnabled = false;
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.searchPanel = {
      visible: true,
      width: 240,
      placeholder: this.translocoService.translate('stylesFeature.stylesList.search'),
    };
    this.gridOptions.toolbarOptions.items = [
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
        tooltipText: this.translocoService.translate(`${featureScopeName}.style.edit`),
        itemClicked: (_) => this.editStyle(),
      },
      {
        ...defaultCustomButtonToolbarItem,
        location: 'after',
        templateCssClass: 'ticons ticons-file_copy action-icon',
        iconOnly: true,
        disableItem$: this.menuItemDisabled$,
        tooltipText: this.translocoService.translate(`${featureScopeName}.style.duplicate`),
        itemClicked: (_) => this.duplicateStyle(),
      },
      {
        location: 'after',
        template: 'secondaryButtonAction',
        text: this.translocoService.translate(`${featureScopeName}.style.addCompanyStyles`),
        itemClicked: (_) => this.addCompanyStyles(),
        hideItem$: this.isAddCompanyStylesHidden$,
      },
      {
        location: 'after',
        template: 'createAction',
        text: this.translocoService.translate(`${featureScopeName}.style.createStyle`),
        itemClicked: (_) => this.createStyle(),
      },
    ];

    this.gridOptions.onRowClick = this.onRowClick;
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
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
    this.styleTitle = this.translocoService.translate(`${featureScopeName}.style.createStyle`);
    this.stylesFacade.toggleCreateStyleDialog();
  }

  editStyle() {
    this.style = { ...this.mepGrid.dxGrid.selectedRowKeys[0] };
    this.isDuplicateStyle = false;
    this.styleTitle = this.translocoService.translate(`${featureScopeName}.style.editStyle`);
    this.stylesFacade.toggleCreateStyleDialog();
  }

  duplicateStyle() {
    this.style = { ...this.mepGrid.dxGrid.selectedRowKeys[0] };
    this.style.name = '';
    this.style.id = null;
    this.isDuplicateStyle = true;
    this.styleTitle = this.translocoService.translate(`${featureScopeName}.style.duplicateStyle`);
    this.stylesFacade.toggleCreateStyleDialog();
  }

  onCreateStyleCanceled() {
    this.stylesFacade.toggleCreateStyleDialog();
  }

  addCompanyStyles() {
    this.stylesFacade.toggleAddCompanyStylesDialog();
    this.styleTitle = this.translocoService.translate(`${featureScopeName}.style.addCompanyStyles`);
  }

  onAddCompanyStylesCanceled() {
    this.stylesFacade.toggleAddCompanyStylesDialog();
  }

  deleteStyle() {
    const deleteCompanyStyleDescription = `${featureScopeName}.style.deleteCompanyStyleDescription`;
    const deleteJobStyleDescription = `${featureScopeName}.style.deleteJobStyleDescription`;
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
            label: this.translocoService.translate(`${featureScopeName}.style.job`),
            active: true,
          },
          {
            id: StyleLevel.Company,
            label: this.translocoService.translate(`${featureScopeName}.style.company`),
          },
        ];
        break;
      case StyleLevel.Company:
        this.tabs = [
          {
            id: StyleLevel.Company,
            label: this.translocoService.translate(`${featureScopeName}.style.company`),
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

  get PopupType() {
    return PopupType;
  }

  ngOnDestroy() {
    this.alive = false;
    this.stylesFacade.forceClosePopupDialogs();
  }
}
