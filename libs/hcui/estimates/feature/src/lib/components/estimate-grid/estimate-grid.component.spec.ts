import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ApplicationType, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { ConfirmationDialog } from '@hcworkspace/shared/ui';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { Currency } from '@hcworkspace/utils-common';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ManageEstimateComponent } from '../manage-estimate/manage-estimate.component';
import { EstimateGridConfig } from './configuration/estimate-grid-config';
import { EstimateGridComponent } from './estimate-grid.component';

describe('EstimateGridComponent', () => {
  const estimates = [
    {
      id: 'abc',
      name: 'ekp',
      isDeleted: false,
      projectId: '',
      estimateid: 'id1',
      estimatorName: 'string',
      dueDate: null,
      createdDate: null,
      firstDrawingThumbUri: 'string',
      measurementSystem: null,
      laborUnits: null,
      priceUpdateAvailable: false,
      datePriceUpdateAvailable: new Date(),
      physicalDrawings: [],
      currency: Currency.USD,
      mcaaLaborChosen: true,
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      status: 'Draft',
      contentLanguage: 'en',
    },
    {
      id: 'abcd',
      name: 'ekp1',
      isDeleted: false,
      projectId: '',
      estimateid: 'id1',
      estimatorName: 'string',
      dueDate: null,
      createdDate: null,
      firstDrawingThumbUri: 'string',
      measurementSystem: null,
      laborUnits: null,
      priceUpdateAvailable: false,
      datePriceUpdateAvailable: new Date(),
      physicalDrawings: [],
      currency: Currency.USD,
      mcaaLaborChosen: true,
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      status: 'Draft',
      contentLanguage: 'en',
    },
  ];

  beforeEach(() => {
    const gridConfigFactoryStub = {
      options: <any>{
        editing: {
          mode: undefined,
        },
        scrolling: {
          showScrollbar: undefined,
        },
        paging: {
          pageSize: undefined,
        },
        onContentReady: undefined,
        columns: [
          {
            dataField: 'name',
          },
        ],
        stateStoring: { storageKey: '' },
        toolbarOptions: {
          elementAttr: '',
          visible: false,
          items: [],
        },
      },
    };

    const stateServiceStub = <any>{
      featureProjects$: of(false),
      selectedProjectId$: of(''),
      isFeatureProWbsEnabled$: of(),
      applicationId$: of('mep'),
      featureCreateJobs$: of(),
      resetLastUserWbsNode: () => {},
      resetUsedWorkBreakdowns:() => {}
    };

    const estimatesFacadeStub: HcuiEstimatesFacade = <any>{
      get allEstimates$() {
        return of(estimates);
      },
      get loaded$() {
        return of();
      },
      selectEstimate() {},
      deleteEstimate() {},
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, RouterTestingModule],
      declarations: [
        EstimateGridComponent,
        MockComponent(MEPGridComponent),
        MockComponent(ManageEstimateComponent),
        MockComponent(MepToolbarComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: EstimateGridConfig, useFactory: () => gridConfigFactoryStub },
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: ConfirmationDialog, useFactory: () => MockService(ConfirmationDialog, { deleteConfirmation() {} }) },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(EstimateGridComponent);
    const component = fixture.componentInstance;
    //component.appName = 'mep';
    expect(component).toBeTruthy();
  });

  describe('Delete estimate', () => {
    it('should disable the delete button when no item was selected', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

      const stateService: StateService = TestBed.inject(StateService);
      spyOn(stateService, 'resetLastUserWbsNode').and.callFake(() => {});

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      component.onSelectionChanged(of([]));
      fixture.detectChanges();

      let expected: boolean;
      const deleteButton = component.gridOptions.toolbarOptions.items.find(i => i.id === "deleteEstimate");
      deleteButton.disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged({});

      expect(expected).toBeTruthy();
    });

    it('should enable the delete button when an item was selected', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

      const stateService: StateService = TestBed.inject(StateService);
      spyOn(stateService, 'resetLastUserWbsNode').and.callFake(() => {});

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      component.onSelectionChanged({ selectedRowsData: [{ id: '1' }] });

      fixture.detectChanges();

      let expected: boolean;
      const deleteButton = component.gridOptions.toolbarOptions.items.find(i => i.id === "deleteEstimate");
      deleteButton.disableItem$.subscribe((disabled) => (expected = disabled));
      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] });

      expect(expected).toBeFalsy();
    });

    it('should call estimatefacade.deleteEstimate if dialogResult is true', async () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const deleteEstimateSpy = spyOn(estimatesFacade, 'deleteEstimate').and.callFake(() => {});

      const stateService: StateService = TestBed.inject(StateService);
      spyOn(stateService, 'resetLastUserWbsNode').and.callFake(() => {});

      const confirmationDialog: ConfirmationDialog = TestBed.inject(ConfirmationDialog);
      spyOn(confirmationDialog, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.deleteSelectedEstimate(<any>{ id: 'test' });

      await fixture.whenStable();

      expect(deleteEstimateSpy).toHaveBeenCalledWith('test');
    });

    it('should not call estimatefacade.deleteEstimate and deselect all rows if dialogResult is false', async () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const deleteEstimateSpy = spyOn(estimatesFacade, 'deleteEstimate').and.callFake(() => {});

      const stateService: StateService = TestBed.inject(StateService);
      spyOn(stateService, 'resetLastUserWbsNode').and.callFake(() => {});

      const confirmationDialog: ConfirmationDialog = TestBed.inject(ConfirmationDialog);
      spyOn(confirmationDialog, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      component.mepGrid = <any>{
        dxGrid: {
          instance: { deselectAll() {} },
        },
      };
      const deselectAllSpy = spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');
      fixture.detectChanges();

      component.deleteSelectedEstimate(<any>{ id: 'test' });

      await fixture.whenStable();

      expect(deleteEstimateSpy).not.toHaveBeenCalledWith('test');
      expect(deselectAllSpy).not.toHaveBeenCalled();
    });

    [{ selectedRowsData: [{ id: '123456' }] }, { selectedRowsData: undefined }].forEach((selectedRows) => {
      it('should call deleteSelectedEstimate when delete button is clicked', () => {
        const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates));
        spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

        const confirmationDialog: ConfirmationDialog = TestBed.inject(ConfirmationDialog);
        const deleteSpy = spyOn(confirmationDialog, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });

        const fixture = TestBed.createComponent(EstimateGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.mepGrid = <any>{
          dxGrid: {
            instance: {
              repaint: jasmine.createSpy('repaint'),
              refresh: jasmine.createSpy('refresh'),
              deselectAll: jasmine.createSpy('deselectAll'),
            },
          },
        };

        component.mepGrid.dxGrid = <any>{
          instance: <any>{
            getRowIndexByKey: (key: string) => 1,
          },
        };

        component.onSelectionChanged(selectedRows);
        fixture.detectChanges();

        const deleteButton = component.gridOptions.toolbarOptions.items.find(i => i.id === "deleteEstimate");
        deleteButton.itemClicked(undefined);
        fixture.detectChanges();

        expect(deleteSpy).toHaveBeenCalled();
      });
    });
  });

  describe('Create estimate', () => {
    it('should hide the create button when the projectId is noproject', () => {
      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const createButton = component.gridOptions.toolbarOptions.items.find(i => i.id === "createEstimate")

      let expected: boolean;
      createButton.hideItem$.subscribe((hidden) => (expected = hidden));

      component.hideCreateEstimateButton$.next(true);

      expect(expected).toEqual(true);
    });

    it('should show the create button when not showing estimates without projects', () => {
      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const createButton = component.gridOptions.toolbarOptions.items.find(i => i.id === "createEstimate");

      let expected: boolean;
      createButton.hideItem$.subscribe((hidden) => (expected = hidden));

      component.hideCreateEstimateButton$.next(false);

      expect(expected).toEqual(false);
    });

    it('should call createEstimate when create button is clicked', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const createSpy = spyOn(component, 'createEstimate');

      component.onSelectionChanged({});
      fixture.detectChanges();

      const createButton = component.gridOptions.toolbarOptions.items.find(i => i.id === "createEstimate");
      createButton.itemClicked(undefined);
      fixture.detectChanges();

      expect(createSpy).toHaveBeenCalled();
    });
  });

  describe('Edit estimate', () => {
    [{ selectedRowsData: [{ id: '123456' }] }, { selectedRowsData: undefined }].forEach((selectedRows) => {
      it('should call editEstimate when edit button is clicked', () => {
        const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates));
        spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

        const fixture = TestBed.createComponent(EstimateGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const editSpy = spyOn(component, 'editEstimate');

        component.mepGrid = <any>{
          dxGrid: {
            instance: {
              repaint: jasmine.createSpy('repaint'),
              refresh: jasmine.createSpy('refresh'),
              deselectAll: jasmine.createSpy('deselectAll'),
            },
          },
        };

        component.mepGrid.dxGrid = <any>{
          instance: <any>{
            getRowIndexByKey: (key: string) => 1,
          },
        };

        component.onSelectionChanged(selectedRows);
        fixture.detectChanges();

        const editButton = component.gridOptions.toolbarOptions.items.find(i => i.id === "editEstimate");
        editButton.itemClicked(undefined);
        fixture.detectChanges();

        expect(editSpy).toHaveBeenCalled();
      });
    });

    it('editEstimate should set isCreateEstimatePopUpVisible to true, isNewEstimate to false and bind estimateViewModel to selected grid row', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;
      component.user = 'EstimatorName';
      component.isNewEstimate = true;
      let expectedViewModel = new HcuiEstimateViewModel(component.user);
      expectedViewModel = {
        ...expectedViewModel,
        id: 'abcd',
        name: 'ekp1',
        isDeleted: false,
        projectId: '',
        estimateid: 'id1',
        dueDate: null,
        createdDate: null,
        firstDrawingThumbUri: 'string',
        measurementSystem: null,
        priceUpdateAvailable: false,
        datePriceUpdateAvailable: new Date(),
        physicalDrawings: [],
        currency: Currency.USD,
        mcaaLaborChosen: false,
        region: 'US',
        industry: DiscriminatorIndustry.Mechanical,
        status: 'Draft',
      };

      testFixture.detectChanges();

      const selectedRows = { selectedRowsData: [expectedViewModel] };
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          getRowIndexByKey: (key: string) => 1,
          getSelectedRowsData: () => [expectedViewModel],
        },
      };
      component.gridOptions.onSelectionChanged(selectedRows);

      component.editEstimate();

      expect(component.isCreateEstimatePopUpVisible).toBeTruthy();
      expect(component.isNewEstimate).toBeFalsy();
      expect(component.estimateViewModel).toEqual(expectedViewModel);
    });
  });

  describe('Projects', () => {
    it('should set isProjectsFeatureEnabled if featureProjects$ is true', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([<any>{ id: 'test', name: 'test' }]));
      stateService.featureProjects$ = of(true);

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isProjectsFeatureEnabled).toBeTruthy();
    });

    it('should get the projectId from stateService', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([<any>{ id: 'test', name: 'test' }]));
      stateService.selectedProjectId$ = of('test');

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.projectId).toBe('test');
    });

    it('should filter allEstimates to ones without projectids and set hideCreateEstimateButton$ to true if projects feature is enabled and projectId is set to noproject', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimates[0].projectId = 'test0';
      estimates[1].projectId = null;
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureProjects$ = of(true);
      stateService.selectedProjectId$ = of('noproject');
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;
      component.hasEstimates = false;

      testFixture.detectChanges();

      component.estimates.load().then((items) => {
        expect(items.length).toBe(1);
        expect(items[0].id).toBe('abcd');
      });

      expect(component.hideCreateEstimateButton$.value).toEqual(true);
      expect(component.hasEstimates).toBeTruthy();
    });

    it('should filter allEstimates and set hideCreateEstimateButton$ to false if projects feature is enabled and projectId is set and selectedProjectId matches', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimates[0].projectId = 'test0';
      estimates[1].projectId = 'test1';
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureProjects$ = of(true);
      stateService.selectedProjectId$ = of('test1');
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;
      component.hasEstimates = false;

      testFixture.detectChanges();

      expect(component.hideCreateEstimateButton$.value).toEqual(false);
      expect(component.hasEstimates).toBeTruthy();
    });

    it('should set hideCreateEstimateButton$ to false if application type is liveCount and featureCreateJobs is true', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureCreateJobs$ = of(true);
      stateService.applicationId$ = of(ApplicationType.LiveCount);
      const testFixture = TestBed.createComponent(EstimateGridComponent);

      const component = testFixture.componentInstance;
      component.applicationId = ApplicationType.LiveCount;
      component.isCreateJobsFeatureEnabled = true;
      testFixture.detectChanges();

      expect(component.hideCreateEstimateButton$.value).toEqual(false);
    });

    it('should set hideCreateEstimateButton$ to true if featureCreateJobs is false', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureCreateJobs$ = of(false);
      stateService.applicationId$ = of(ApplicationType.LiveCount);
      const testFixture = TestBed.createComponent(EstimateGridComponent);

      const component = testFixture.componentInstance;
      component.isCreateJobsFeatureEnabled = false;
      testFixture.detectChanges();

      expect(component.hideCreateEstimateButton$.value).toEqual(true);
    });

    it('should filter out allEstimates if projects feature is enabled and projectId is set and selectedProjectId does not match', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimates[0].projectId = 'test0';
      estimates[1].projectId = 'test1';
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureProjects$ = of(true);
      stateService.selectedProjectId$ = of('test2');
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;
      component.hasEstimates = false;

      testFixture.detectChanges();

      expect(component.hasEstimates).toBeFalsy();
    });
  });

  describe('OnContentReady', () => {
    it('createEstimate should set isCreateEstimatePopUpVisible to true and initialize estimateViewModel', () => {
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;
      component.user = 'EstimatorName';
      const expectedUser = new HcuiEstimateViewModel(component.user);

      component.createEstimate();

      expect(component.isCreateEstimatePopUpVisible).toBeTruthy();
      expect(component.estimateViewModel).toEqual(expectedUser);
    });

    it('onClosePopup should set isCreateEstimatePopUpVisible to false', () => {
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;

      component.onClosePopup();

      expect(component.isCreateEstimatePopUpVisible).toBeFalsy();
    });
  });

  describe('onActionItemClicked()', () => {
    it('should call createEstimate() if action is create', () => {
      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      const addSpy = spyOn(component, 'createEstimate');

      component.onActionItemClicked('create');

      expect(addSpy).toHaveBeenCalled();
    });
  });

  describe('onRowDblClick()', () => {
    it('should select an estimate when user double clicks and call resetLastUserWbsNode() if featureProWbs is false ', () => {
      const expectedEstimateid = 'testId';
      const fakeEvent = { data: { id: expectedEstimateid } };

      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const selectEstimateSpy = spyOn(estimatesFacade, 'selectEstimate').and.callFake(() => {});
      const stateService: StateService = TestBed.inject(StateService);
      spyOn(stateService, 'resetLastUserWbsNode').and.callFake(() => {});
      stateService.isFeatureProWbsEnabled$ = of(false);

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onRowDblClick(fakeEvent);

      expect(selectEstimateSpy).toHaveBeenCalledWith(expectedEstimateid);
      expect(stateService.resetLastUserWbsNode).toHaveBeenCalled();
    });

    it('should call resetUsedWorkBreakdowns() if featureProWbs is true ', () => {
      const expectedEstimateid = 'testId';
      const fakeEvent = { data: { id: expectedEstimateid } };

      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      spyOn(stateService, 'resetUsedWorkBreakdowns').and.callFake(() => {});
      stateService.isFeatureProWbsEnabled$ = of(true);

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onRowDblClick(fakeEvent);

      expect(stateService.resetUsedWorkBreakdowns).toHaveBeenCalled();
    });
  });

  describe('onToolbarPreparing', () => {
    it('should add id for grid toolbar and set search panel position', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureProjects$ = of(false);

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      component.onSelectionChanged({ selectedRowsData: [{ id: '1' }] });

      const args = <any>{ toolbarOptions: { items: [{ location: 'before', name: 'searchPanel' }] } };
      component.onToolbarPreparing(args);
      fixture.detectChanges();

      expect(args.toolbarOptions.elementAttr.id).toEqual('estimateGridToolbar');
      expect(args.toolbarOptions.items.find((item) => item.name === 'searchPanel').location).toEqual('before');
    });

    it('should call translate for create', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;

      component.setToolbarItems();

      expect(translateSpy).toHaveBeenCalledWith('estimates.createEstimate');
    });

    it('should set hasEstimates to true if allEstimates has a length greater than 0', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(estimates));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureProjects$ = of(false);
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;
      component.hasEstimates = false;

      testFixture.detectChanges();

      expect(component.hasEstimates).toBeTruthy();
    });

    it('should not set hasEstimates to true if allEstimates does not have a length greater than 0', () => {
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureProjects$ = of(false);
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;

      testFixture.detectChanges();

      expect(component.hasEstimates).toBeFalsy();
    });
  });

  it('applicationId$ should return type of the application', () => {
    const stateService = TestBed.inject(StateService);
    stateService.applicationId$ = of(ApplicationType.Mep);

    const fixture = TestBed.createComponent(ManageEstimateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    stateService.applicationId$.subscribe((data) => {
      expect(component.applicationId).toEqual(data);
    });
  });
});
