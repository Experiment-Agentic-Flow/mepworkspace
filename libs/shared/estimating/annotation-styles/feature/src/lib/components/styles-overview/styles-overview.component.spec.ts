import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { StylesOverviewComponent } from './styles-overview.component';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { StylesOverviewGridConfig } from './configuration/styles-overview-grid.config';
import DataSource from 'devextreme/data/data_source';
import { By } from '@angular/platform-browser';
import { PopupType, Style, StyleLevel } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { StateService } from '../../application-services/state.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxDataGridComponent } from 'devextreme-angular/ui/data-grid';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { Component, Input } from '@angular/core';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';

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
        };
      },
    };

    const stateServiceStub = MockService(StateService, {
      estimateId$: of('estimateId'),
    });

    const dialogServiceStub = MockService(MepDialogService);

    const stylesFacadeStub = MockService(StylesFacade, {
      companyStyles$: EMPTY,
      jobStyles$: of([]),
      isStylesLoaded$: EMPTY,
      activePopupType$: EMPTY,
      toggleCreateStyleDialog() {},
      toggleAddCompanyStylesDialog() {},
      forceClosingPopupDialogs() {},
      isStyleSaving$: EMPTY,
      menuItemDisabled$: EMPTY,
      toggleCreateStyleForLayerDialog: () => {},
    });

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        StylesOverviewComponent,
        ModusTabsComponentStub,
        MockComponent(MEPGridComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: StylesFacade, useFactory: () => stylesFacadeStub },
        { provide: StylesOverviewGridConfig, useFactory: () => stylesGridConfigMock },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: MepDialogService, useValue: dialogServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    createComponent();
  });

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
        jasmine.objectContaining({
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
      const stylesFacadeStub = TestBed.inject(StylesFacade);
      spyOn(stylesFacadeStub, 'clearSelectedStyle');

      createComponent();

      expect(stylesFacadeStub.clearSelectedStyle).toHaveBeenCalled();
    });

    it('should close style dialog which remained opened from past interactions', () => {
      const stylesFacadeStub = TestBed.inject(StylesFacade);
      spyOn(stylesFacadeStub, 'forceClosingPopupDialogs');

      createComponent();

      expect(stylesFacadeStub.forceClosingPopupDialogs).toHaveBeenCalled();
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
    stateService.estimateId$ = of('estimate-id');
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
    it('should add the search panel to the beginning of the toolbar', () => {
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;

      component.gridOptions.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: COMPANY_STYLES_MOCK,
        },
      });
      fixture.detectChanges();

      const args = <any>{ toolbarOptions: { items: [{ location: 'before', name: 'searchPanel' }] } };
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      mepGrid.gridOptions.onToolbarPreparing(args);
      fixture.detectChanges();
      expect(args.toolbarOptions.items[5]).toEqual({ location: 'before', name: 'searchPanel' });
    });

    it('should call createStyle when create button is clicked', () => {
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const createSpy = spyOn(component, 'createStyle');

      const args = <any>{
        toolbarOptions: {
          items: [
            { location: 'before', name: 'searchPanel' },
            { location: 'after', name: 'createAction' },
          ],
        },
      };
      component.onToolbarPreparing(args);
      fixture.detectChanges();

      const item = args.toolbarOptions.items.find((x) => x.template === 'createAction');
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(createSpy).toHaveBeenCalled();
    });

    it('should call editStyle when edit button is clicked', () => {
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const createSpy = spyOn(component, 'editStyle');

      const args = <any>{
        toolbarOptions: {
          items: [
            { location: 'before', name: 'searchPanel' },
            { location: 'after', name: 'editAction' },
          ],
        },
      };
      component.onToolbarPreparing(args);
      fixture.detectChanges();

      const item = args.toolbarOptions.items.find((x) => x.template === 'editAction');
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(createSpy).toHaveBeenCalled();
    });

    it('should call duplicateStyle when duplicate button is clicked', () => {
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const duplicateStyleSpy = spyOn(component, 'duplicateStyle');

      const args = <any>{
        toolbarOptions: {
          items: [{ location: 'before', name: 'searchPanel' }],
        },
      };
      component.onToolbarPreparing(args);
      fixture.detectChanges();

      const item = args.toolbarOptions.items.find((x) => x.template === 'customAction');
      item.itemClicked();
      fixture.detectChanges();

      expect(duplicateStyleSpy).toHaveBeenCalled();
    });
  });

  it('should call addCompanyStyle when import styles button is clicked', () => {
    const fixture = TestBed.createComponent(StylesOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const createSpy = spyOn(component, 'addCompanyStyle');

    const args = <any>{
      toolbarOptions: {
        items: [
          { location: 'before', name: 'searchPanel' },
          { location: 'after', name: 'secondaryButtonAction' },
        ],
      },
    };
    component.onToolbarPreparing(args);
    fixture.detectChanges();

    const item = args.toolbarOptions.items.find((x) => x.template === 'secondaryButtonAction');
    item.itemClicked(undefined);
    fixture.detectChanges();

    expect(createSpy).toHaveBeenCalled();
  });

  it('should call toggleCreateStyleDialog() on style facade when onCreateStyleCanceled emits', () => {
    const fixture = TestBed.createComponent(StylesOverviewComponent);
    const component = fixture.componentInstance;
    const stylesFacade = TestBed.inject(StylesFacade);
    const expectedSpy = spyOn(stylesFacade, 'toggleCreateStyleDialog');

    component.onCreateStyleCanceled();
    fixture.detectChanges();

    expect(expectedSpy).toHaveBeenCalled();
  });

  it('should call toggleAddCompanyStylesDialog() on style facade when onAddCompanyStylesCanceled emits', () => {
    const fixture = TestBed.createComponent(StylesOverviewComponent);
    const component = fixture.componentInstance;
    const stylesFacade = TestBed.inject(StylesFacade);
    const expectedSpy = spyOn(stylesFacade, 'toggleAddCompanyStylesDialog');

    component.onAddCompanyStylesCanceled();
    fixture.detectChanges();

    expect(expectedSpy).toHaveBeenCalled();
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
      spyOn(mockEvent.component, 'getSelectedRowKeys');
      spyOn(mockEvent.component, 'deselectRows');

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
      const expectedSpy = spyOn(stylesFacade, 'toggleCreateStyleDialog');

      component.createStyle();
      fixture.detectChanges();

      expect(expectedSpy).toHaveBeenCalled();
      expect(component.isDuplicateStyle).toBeFalse();
      expect(component.styleTitle).toEqual('en.stylesFeature.style.createStyle');
    });
  });

  describe('editStyle', () => {
    it('should call toggleCreateStyleDialog on the styles facade', () => {
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      const stylesFacade = TestBed.inject(StylesFacade);
      const expectedSpy = spyOn(stylesFacade, 'toggleCreateStyleDialog');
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

      expect(expectedSpy).toHaveBeenCalled();
      expect(component.isDuplicateStyle).toBeFalse();
      expect(component.styleTitle).toEqual('en.stylesFeature.style.editStyle');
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

      stylesFacadeStub.setSelectedStyle = jasmine.createSpy('setSelectedStyle');
    });

    it('should present user with delete company style confirmation message when a company style is deleted', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      stylesFacade.jobStyles$ = of([]);

      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      const deleteConfirmationSpy = spyOn(dialogServiceStub, 'customDialog').and.returnValue({
        afterClosed$: of(true),
      });
      component.activeTab = StyleLevel.Company;
      const expectedMessage = 'en.stylesFeature.style.deleteCompanyStyleDescription';
      fixture.detectChanges();

      component.deleteStyle();

      expect(deleteConfirmationSpy).toHaveBeenCalledWith(jasmine.objectContaining({ message: expectedMessage }));
    });

    it('should present user with delete job style confirmation message when job style is deleted', () => {
      const DELETE_JOB_STYLE_DESCRIPTION_TRANSLATION = 'en.stylesFeature.style.deleteJobStyleDescription';
      const deleteConfirmationSpy = spyOn(dialogServiceStub, 'customDialog').and.returnValue({
        afterClosed$: of(true),
      });
      component.activeTab = StyleLevel.Job;
      fixture.detectChanges();

      component.deleteStyle();

      expect(deleteConfirmationSpy).toHaveBeenCalledWith(
        jasmine.objectContaining({ message: DELETE_JOB_STYLE_DESCRIPTION_TRANSLATION })
      );
    });

    it('should call stylesFacade.deleteStyle if dialogResult is true', () => {
      spyOn(dialogServiceStub, 'customDialog').and.returnValue({ afterClosed$: of(true) });
      const deleteStyleSpy = spyOn(stylesFacadeStub, 'deleteCompanyStyle');

      component.deleteStyle();
      fixture.detectChanges();

      expect(deleteStyleSpy).toHaveBeenCalled();
    });

    it('should deselectAll if dialogResult is true', () => {
      spyOn(dialogServiceStub, 'customDialog').and.returnValue({ afterClosed$: of(true) });

      component.mepGrid = <any>{
        dxGrid: {
          instance: { deselectAll() {} },
        },
      };
      const gridSpy = spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');
      component.deleteStyle();

      expect(gridSpy).toHaveBeenCalled();
    });

    it('should NOT call stylesFacade.deleteCompanyStyle with the selectedStyleId if dialogResult is false', () => {
      spyOn(dialogServiceStub, 'customDialog').and.returnValue({ afterClosed$: of(false) });
      const deleteStyleSpy = spyOn(stylesFacadeStub, 'deleteCompanyStyle');

      component.deleteStyle();
      fixture.detectChanges();

      expect(deleteStyleSpy).not.toHaveBeenCalled();
    });

    it('should call deleteStyle when delete button is clicked', () => {
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const deleteStyleSpy = spyOn(component, 'deleteStyle');

      const args = <any>{
        toolbarOptions: {
          items: [
            { location: 'before', name: 'searchPanel' },
            { location: 'after', name: 'deleteAction' },
          ],
        },
      };
      component.onToolbarPreparing(args);
      fixture.detectChanges();

      const item = args.toolbarOptions.items.find((x) => x.template === 'deleteAction');
      item.itemClicked(undefined);
      fixture.detectChanges();

      expect(deleteStyleSpy).toHaveBeenCalled();
      expect(component.styleTitle).toEqual('');
    });
  });

  describe('duplicateStyle()', () => {
    it('should call toggleCreateStyleDialog on the styles facade', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      const toggleCreateStyleDialogSpy = spyOn(stylesFacade, 'toggleCreateStyleDialog');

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
      expect(component.isDuplicateStyle).toBeTrue();
      expect(component.styleTitle).toEqual('en.stylesFeature.style.duplicateStyle');
      expect(toggleCreateStyleDialogSpy).toHaveBeenCalledOnceWith();
    });
  });

  describe('addCompanyStyle', () => {
    it('should call toggleAddCompanyStylesDialog on the styles facade', () => {
      const fixture = TestBed.createComponent(StylesOverviewComponent);
      const component = fixture.componentInstance;
      const stylesFacade = TestBed.inject(StylesFacade);
      const expectedSpy = spyOn(stylesFacade, 'toggleAddCompanyStylesDialog');

      component.addCompanyStyle();
      fixture.detectChanges();

      expect(expectedSpy).toHaveBeenCalled();
      expect(component.styleTitle).toEqual('en.stylesFeature.style.addCompanyStyles');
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

  describe('isCreateDialogPopup', () => {
    it('should determine if the active popup type is CreateDialog',()=>{
      component.activePopupType = PopupType.CreateDialog;

      expect(component.isCreateDialogPopup).toEqual(true);
    })
  });


  describe('isAddDialogPopup', () => {
    it('should determine if the active popup type is AddDialog',()=>{
      component.activePopupType = PopupType.AddDialog;

      expect(component.isAddDialogPopup).toEqual(true);
    })
  });

  describe('ngOnDestroy', () => {
    it('should destroy the component and cancel popup dialogs',()=>{
      const stylesFacadeStub = TestBed.inject(StylesFacade);
      spyOn(stylesFacadeStub, 'forceClosingPopupDialogs');

      component.ngOnDestroy();

      expect(component.alive).toEqual(false);
      expect(stylesFacadeStub.forceClosingPopupDialogs).toHaveBeenCalled();
    })
  });
});
