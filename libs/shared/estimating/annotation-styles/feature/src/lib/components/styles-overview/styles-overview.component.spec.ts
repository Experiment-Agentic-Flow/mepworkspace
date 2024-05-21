import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style, StyleLevel } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxDataGridComponent } from 'devextreme-angular/ui/data-grid';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { StylesOverviewGridConfig } from './configuration/styles-overview-grid.config';
import { StylesOverviewComponent } from './styles-overview.component';

@Component({ selector: 'modus-tabs', template: '' })
export class ModusTabsComponentStub {
  @Input() tabs: any[];
}

describe('StylesOverviewComponent', () => {
  let component: StylesOverviewComponent;
  let fixture: ComponentFixture<StylesOverviewComponent>;

  const JOB_STYLES_MOCK = [
    {
      id: 132556,
      jobId: 'job-id',
      name: 'CUSTOM RANK',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: 'Solid',
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
    },
  ];

  const COMPANY_STYLES_MOCK = [
    {
      id: 132556,
      jobId: null,
      name: 'CUSTOM RANK',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: 'Solid',
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
    },
  ];

  beforeEach(async () => {
    const stylesGridConfigMock = {
      getGridOptions() {
        return {
          sorting: {
            mode: '',
          },
          editing: {
            mode: '',
          },
          scrolling: {
            showScrollbar: '',
          },
          remoteOperations: false,
          dataSource: {
            data: [{ id: 'test' }],
          },
          columns: [{ dataField: 'name' }, { dataField: 'industries' }],
          wordWrapEnabled: false,
          hoverStateEnabled: false,
          toolbarOptions: { items: [], showColumnGrouping: false, showColumnPicker: false },
        };
      },
    };

    const stateService = MockService(StateService, {
      selectedEstimate$: of({ id: '' } as Estimate),
    });

    const dialogService = MockService(MepDialogService, {
      customDialog: () => ({ afterClosed$: of(true) }),
    });

    const stylesFacade = MockService(StylesFacade, {
      companyStyles$: EMPTY,
      jobStyles$: of([]),
      isStylesLoaded$: EMPTY,
      activePopupType$: EMPTY,
      toggleCreateStyleDialog() {},
      toggleAddCompanyStylesDialog() {},
      forceClosePopupDialogs() {},
      isStyleSaving$: EMPTY,
      menuItemDisabled$: EMPTY,
      toggleCreateStyleForLayerDialog: () => {},
      loadJobStyles: () => {},
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [
        StylesOverviewComponent,
        ModusTabsComponentStub,
        MockComponent(MEPGridComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: StylesFacade, useValue: stylesFacade },
        { provide: StylesOverviewGridConfig, useFactory: () => stylesGridConfigMock },
        { provide: StateService, useFactory: () => stateService },
        { provide: MepDialogService, useValue: dialogService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    createComponent();
  });

  afterEach(() => jest.restoreAllMocks());

  function createComponent() {
    fixture = TestBed.createComponent(StylesOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should configure the grid options', () => {
      fixture.detectChanges();

      expect(component.gridOptions).toEqual(
        expect.objectContaining({
          sorting: {
            mode: 'single',
          },
          editing: {
            mode: 'cell',
          },
          scrolling: {
            showScrollbar: 'onHover',
          },
          wordWrapEnabled: false,
          hoverStateEnabled: true,
        })
      );
    });

    it('should clear selected style', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      const clearSelectedStyleSpy = jest.spyOn(stylesFacade, 'clearSelectedStyle');

      createComponent();

      expect(clearSelectedStyleSpy).toHaveBeenCalled();
    });

    it('should close style dialog which remained opened from past interactions', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      const forceClosePopupDialogsSpy = jest.spyOn(stylesFacade, 'forceClosePopupDialogs');

      createComponent();

      expect(forceClosePopupDialogsSpy).toHaveBeenCalled();
    });
  });

  it('should setup observables streams on ngOnInit()', () => {
    const stylesFacade = TestBed.inject(StylesFacade);
    stylesFacade.isStylesLoaded$ = of(false);
    stylesFacade.isStyleSaving$ = of(false);

    component.ngOnInit();
    fixture.detectChanges();

    expect(component.isStylesLoaded$).toEqual(stylesFacade.isStylesLoaded$);
    expect(component.isStyleSaving$).toEqual(stylesFacade.isStyleSaving$);
  });

  it('should assign company styles data to gridOptions dataSource when on Company Tab', () => {
    const stylesFacade = TestBed.inject(StylesFacade);
    stylesFacade.companyStyles$ = of(<any>COMPANY_STYLES_MOCK);
    stylesFacade.jobStyles$ = of([]);
    const fixture = TestBed.createComponent(StylesOverviewComponent);
    const component = fixture.componentInstance;

    component.activeTab = StyleLevel.Company;
    fixture.detectChanges();

    stylesFacade.companyStyles$.subscribe((data) => {
      expect(component.gridOptions.dataSource).toEqual(data);
    });
  });

  it('should assign job styles data to gridOptions dataSource when on Job Tab', () => {
    const stateService = TestBed.inject(StateService);
    stateService.selectedEstimate$ = of({ id: 'estimate-id' } as Estimate);
    const stylesFacade = TestBed.inject(StylesFacade);
    stylesFacade.jobStyles$ = of(<any>JOB_STYLES_MOCK);
    const fixture = TestBed.createComponent(StylesOverviewComponent);
    const component = fixture.componentInstance;

    component.activeTab = StyleLevel.Job;
    fixture.detectChanges();

    stylesFacade.jobStyles$.subscribe((data) => {
      expect(component.gridOptions.dataSource).toEqual(data);
    });
  });

  describe('onToolbarPreparing', () => {
    it('should call createStyle when create button is clicked', () => {
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      const createSpy = jest.spyOn(component, 'createStyle');

      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.template === 'createAction');
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(createSpy).toHaveBeenCalled();
    });

    it('should call editStyle when edit button is clicked', () => {
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      const createSpy = jest.spyOn(component, 'editStyle');

      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.dxGrid = <DxDataGridComponent> {
        instance: { getSelectedRowKeys: () => <any>(['style-id-1']) },
        selectedRowKeys: ['style-id-1'],
      };

      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.template === 'editAction');
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(createSpy).toHaveBeenCalled();
    });

    it('should call duplicateStyle when duplicate button is clicked', () => {
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      const duplicateStyleSpy = jest.spyOn(component, 'duplicateStyle');

      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.dxGrid = <DxDataGridComponent> {
        instance: { getSelectedRowKeys: () => <any>(['style-id-1']) },
        selectedRowKeys: ['style-id-1'],
      };

      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.template === 'customAction');
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(duplicateStyleSpy).toHaveBeenCalled();
    });
  });

  it('should call addCompanyStyles when import styles button is clicked', () => {
    const fixture = TestBed.createComponent(StylesOverviewComponent);
    const component = fixture.componentInstance;
    const addCompanyStyleSpy = jest.spyOn(component, 'addCompanyStyles');

    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.template === 'secondaryButtonAction');
    item.itemClicked(undefined);
    fixture.detectChanges();

    expect(addCompanyStyleSpy).toHaveBeenCalled();
  });

  it('should call toggleCreateStyleDialog() on style facade when onCreateStyleCanceled emits', () => {
    const fixture = TestBed.createComponent(StylesOverviewComponent);
    const component = fixture.componentInstance;
    const stylesFacade = TestBed.inject(StylesFacade);
    const toggleCreateStyleDialogSpy = jest.spyOn(stylesFacade, 'toggleCreateStyleDialog');

    component.onCreateStyleCanceled();
    fixture.detectChanges();

    expect(toggleCreateStyleDialogSpy).toHaveBeenCalledTimes(1);
    expect(toggleCreateStyleDialogSpy).toHaveBeenCalled();
  });

  it('should call toggleAddCompanyStylesDialog() on style facade when onAddCompanyStylesCanceled emits', () => {
    const fixture = TestBed.createComponent(StylesOverviewComponent);
    const component = fixture.componentInstance;
    const stylesFacade = TestBed.inject(StylesFacade);
    const toggleAddCompanyStylesDialogSpy = jest.spyOn(stylesFacade, 'toggleAddCompanyStylesDialog');

    component.onAddCompanyStylesCanceled();
    fixture.detectChanges();

    expect(toggleAddCompanyStylesDialogSpy).toHaveBeenCalled();
  });

  describe('onRowClick', () => {
    it('should deselect the rows on the data grid when selectionChangedRaised is false', () => {
      const mockEvent = {
        component: {
          getSelectedRowKeys() {
            return 'test-id';
          },
          deselectRows() {},
        },
      };

      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      component.selectionChangedRaised = false;
      jest.spyOn(mockEvent.component, 'getSelectedRowKeys');
      jest.spyOn(mockEvent.component, 'deselectRows');

      component.onRowClick(mockEvent);

      expect(mockEvent.component.getSelectedRowKeys).toHaveBeenCalled();
      expect(mockEvent.component.deselectRows).toHaveBeenCalled();
      expect(component.selectionChangedRaised).toBe(false);
    });

    it('should not deselect the rows on the data grid when selectionChangedRaised is true', () => {
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      component.selectionChangedRaised = true;
      component.onRowClick(<any>{});
      expect(component.selectionChangedRaised).toBe(false);
    });
  });

  describe('onSelectionChanged', () => {
    it('should call onSelectionChanged() when event.selectedRowsData have data', () => {
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      const event = <any>{ selectedRowsData: [{ name: 'test', id: '123' }] };
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      mepGrid.gridOptions.onSelectionChanged(event);
      expect(component.selectionChangedRaised).toBeTruthy();
    });

    it('should call onSelectionChanged() when event.selectedRowsData have no data', () => {
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      const event = <any>{ selectedRowsData: [] };
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      mepGrid.gridOptions.onSelectionChanged(event);
      expect(component.selectionChangedRaised).toBeTruthy();
    });
  });

  describe('onTabChanged', () => {
    it('should set the selected tab when a tab is clicked', () => {
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      component.activeTab = StyleLevel.Company;
      fixture.detectChanges();

      const tabSelected = { id: StyleLevel.Job };
      component.onTabChange(tabSelected);
      fixture.detectChanges();
      component.onTabChange(tabSelected);

      expect(component.activeTab).toEqual(StyleLevel.Job);
    });

    it('should set the dataSource of the grid', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      stylesFacade.companyStyles$ = of(<any>COMPANY_STYLES_MOCK);
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      component.activeTab = StyleLevel.Job;
      fixture.detectChanges();

      const tabSelected = { id: StyleLevel.Company };
      component.onTabChange(tabSelected);
      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toEqual(COMPANY_STYLES_MOCK);
    });
  });

  describe('createStyle', () => {
    it('should call toggleCreateStyleDialog on the styles facade', () => {
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      const stylesFacade = TestBed.inject(StylesFacade);
      const toggleCreateStyleDialogSpy = jest.spyOn(stylesFacade, 'toggleCreateStyleDialog');

      component.createStyle();
      fixture.detectChanges();

      expect(toggleCreateStyleDialogSpy).toHaveBeenCalledTimes(1);
      expect(toggleCreateStyleDialogSpy).toHaveBeenCalled();
      expect(component.isDuplicateStyle).toEqual(false);
      expect(component.styleTitle).toEqual('stylesFeature.style.createStyle');
    });
  });

  describe('editStyle', () => {
    it('should call toggleCreateStyleDialog on the styles facade', () => {
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      const stylesFacade = TestBed.inject(StylesFacade);
      const toggleCreateStyleDialogSpy = jest.spyOn(stylesFacade, 'toggleCreateStyleDialog');
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getSelectedRowKeys: () => ['style-id-1'],
          },
        },
      };
      component.mepGrid.dxGrid.selectedRowKeys = ['style-id-1'];
      component.editStyle();
      fixture.detectChanges();

      expect(toggleCreateStyleDialogSpy).toHaveBeenCalledTimes(1);
      expect(toggleCreateStyleDialogSpy).toHaveBeenCalled();
      expect(component.isDuplicateStyle).toEqual(false);
      expect(component.styleTitle).toEqual('stylesFeature.style.editStyle');
    });
  });

  describe('deleteStyle', () => {
    let dialogServiceStub: MepDialogService;
    let stylesFacadeStub: StylesFacade;

    beforeEach(() => {
      dialogServiceStub = TestBed.inject(MepDialogService);
      stylesFacadeStub = TestBed.inject(StylesFacade);
      fixture = TestBed.createComponent(StylesOverviewComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      stylesFacadeStub.setSelectedStyle = jest.fn();
    });

    afterEach(() => jest.restoreAllMocks());

    it('should present user with delete company style confirmation message when a company style is deleted', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      stylesFacade.jobStyles$ = of([]);

      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      const deleteConfirmationSpy = jest.spyOn(dialogServiceStub, 'customDialog').mockReturnValue({
        afterClosed$: of(true),
      });
      component.activeTab = StyleLevel.Company;
      const expectedMessage = 'stylesFeature.style.deleteCompanyStyleDescription';
      fixture.detectChanges();

      component.deleteStyle();

      expect(deleteConfirmationSpy).toHaveBeenCalledWith(expect.objectContaining({ message: expectedMessage }));
    });

    it('should present user with delete job style confirmation message when job style is deleted', () => {
      const DELETE_JOB_STYLE_DESCRIPTION_TRANSLATION = 'stylesFeature.style.deleteJobStyleDescription';
      const deleteConfirmationSpy = jest.spyOn(dialogServiceStub, 'customDialog').mockReturnValue({
        afterClosed$: of(true),
      });
      component.activeTab = StyleLevel.Job;
      fixture.detectChanges();

      component.deleteStyle();

      expect(deleteConfirmationSpy).toHaveBeenCalledWith(
        expect.objectContaining({ message: DELETE_JOB_STYLE_DESCRIPTION_TRANSLATION })
      );
    });

    it('should call stylesFacade.deleteStyle if dialogResult is true', () => {
      jest.spyOn(dialogServiceStub, 'customDialog').mockReturnValue({ afterClosed$: of(true) });
      const stylesFacade = TestBed.inject(StylesFacade);
      const deleteCompanyStyleSpy = jest.spyOn(stylesFacade, 'deleteCompanyStyle');

      component.deleteStyle();
      fixture.detectChanges();

      expect(deleteCompanyStyleSpy).toHaveBeenCalled();
    });

    it('should deselectAll if dialogResult is true', () => {
      jest.spyOn(dialogServiceStub, 'customDialog').mockReturnValue({ afterClosed$: of(true) });

      component.mepGrid = <any>{
        dxGrid: {
          instance: { deselectAll() {} },
        },
      };
      const gridSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');
      component.deleteStyle();

      expect(gridSpy).toHaveBeenCalled();
    });

    it('should NOT call stylesFacade.deleteCompanyStyle with the selectedStyleId if dialogResult is false', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      const deleteCompanyStyleSpy = jest.spyOn(stylesFacade, 'deleteCompanyStyle');
      jest.spyOn(dialogServiceStub, 'customDialog').mockReturnValue({ afterClosed$: of(false) });

      component.deleteStyle();
      fixture.detectChanges();

      expect(deleteCompanyStyleSpy).not.toHaveBeenCalled();
    });

    it('should call deleteStyle when delete button is clicked', () => {
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      const deleteStyleSpy = jest.spyOn(component, 'deleteStyle');

      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const item = mepGrid.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(deleteStyleSpy).toHaveBeenCalled();
      expect(component.styleTitle).toEqual('');
    });
  });

  describe('duplicateStyle()', () => {
    it('should call toggleCreateStyleDialog on the styles facade', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      const toggleCreateStyleDialogSpy = jest.spyOn(stylesFacade, 'toggleCreateStyleDialog');

      const style: Style = {
        id: 'style-id',
        name: 'style-name',
        fillColor: 'fill-color',
      } as Style;

      component.mepGrid = {
        dxGrid: {
          selectedRowKeys: [style],
        } as DxDataGridComponent,
      } as MEPGridComponent;

      component.duplicateStyle();

      expect(component.style.id).toEqual(null);
      expect(component.style.name).toEqual('');
      expect(component.style.fillColor).toEqual('fill-color');
      expect(component.isDuplicateStyle).toEqual(true);
      expect(component.styleTitle).toEqual('stylesFeature.style.duplicateStyle');
      expect(toggleCreateStyleDialogSpy).toHaveBeenCalledTimes(1);
      expect(toggleCreateStyleDialogSpy).toHaveBeenCalled();
    });
  });

  describe('addCompanyStyle', () => {
    it('should call toggleAddCompanyStylesDialog on the styles facade', () => {
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      const stylesFacade = TestBed.inject(StylesFacade);
      const toggleAddCompanyStylesDialogSpy = jest.spyOn(stylesFacade, 'toggleAddCompanyStylesDialog');

      component.addCompanyStyles();
      fixture.detectChanges();

      expect(toggleAddCompanyStylesDialogSpy).toHaveBeenCalled();
      expect(component.styleTitle).toEqual('stylesFeature.style.addCompanyStyles');
    });
  });

  describe('Styles tabs', () => {
    it('should show company and job tabs and job context is present', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      stylesFacade.jobStyles$ = of(<any>JOB_STYLES_MOCK);

      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.tabs.length).toEqual(2);
      expect(component.tabs[0].id).toEqual(StyleLevel.Job);
      expect(component.tabs[1].id).toEqual(StyleLevel.Company);
    });

    it('should show company tab only job context is not present', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      stylesFacade.jobStyles$ = of([]);

      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.tabs.length).toEqual(1);
      expect(component.tabs[0].id).toEqual(StyleLevel.Company);
    });

    it('should load job styles for selected estimate if it are not loaded', () => {
      const estimate = { id: 'estimateId', industry: DiscriminatorIndustry.Electrical } as Estimate;

      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimate$ = of(estimate);

      const stylesFacade = TestBed.inject(StylesFacade);
      const loadJobStylesSpy = jest.spyOn(stylesFacade, 'loadJobStyles');

      const fixture = TestBed.createComponent(StylesOverviewComponent);
      fixture.detectChanges();

      expect(loadJobStylesSpy).toHaveBeenCalledWith(estimate.id, estimate.industry);
    });
  });

  describe('Styles Grid', () => {
    it('should show the company styles grid when current tab is company', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      stylesFacade.jobStyles$ = of([]);

      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      component.activeTab = StyleLevel.Company;
      fixture.detectChanges();

      const grid = fixture.debugElement.query(By.css(`#companyStylesGrid`)).injector.get(MEPGridComponent);
      expect(grid).toBeTruthy();
    });

    it('should show the job styles grid when job context is present, and current tab is job', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      stylesFacade.jobStyles$ = of(<any>JOB_STYLES_MOCK);

      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      component.activeTab = StyleLevel.Job;
      fixture.detectChanges();

      const grid = fixture.debugElement.query(By.css(`#jobStylesGrid`)).injector.get(MEPGridComponent);
      expect(grid).toBeTruthy();
    });
  });

  describe('ngOnDestroy', () => {
    it('should destroy the component and cancel popup dialogs', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      const forceClosePopupDialogsSpy = jest.spyOn(stylesFacade, 'forceClosePopupDialogs');

      component.ngOnDestroy();

      expect(component.alive).toEqual(false);
      expect(forceClosePopupDialogsSpy).toHaveBeenCalled();
    });
  });
});
