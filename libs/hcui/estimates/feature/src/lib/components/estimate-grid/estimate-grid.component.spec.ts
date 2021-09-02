import { By } from '@angular/platform-browser';
import { ManageEstimateComponent } from '../manage-estimate/manage-estimate.component';
import { Currency } from '@hcworkspace/utils-common';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Estimate, EstimatesFacade, EstimateViewModel } from '@hcworkspace/hcui/estimates/data-access';
import { EstimateGridComponent } from './estimate-grid.component';
import { EstimateGridConfig } from './configuration/estimate-grid-config';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent, MockService } from 'ng-mocks';
import { RouterTestingModule } from '@angular/router/testing';
import { StateService } from '../../application-services/state.service';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { of } from 'rxjs';
import { ConfirmationDialog } from '@hcworkspace/shared/ui';

describe('EstimateGridComponent', () => {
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
      },
    },
  };
  const estimates: Estimate[] = [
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

  let estimatesFacadeStub: EstimatesFacade;
  estimatesFacadeStub = <any>{
    get allEstimates$() {
      return of(estimates);
    },
    get loaded$() {
      return of();
    },
    selectEstimate() {},
    deleteEstimate() {},
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, RouterTestingModule],
      declarations: [EstimateGridComponent, MockComponent(MEPGridComponent), MockComponent(ManageEstimateComponent)],
      providers: [
        { provide: EstimateGridConfig, useFactory: () => gridConfigFactoryStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        {
          provide: StateService,
          useFactory: () => MockService(StateService, { resetUnassignedScheduleItems() {}, resetLastUserWbsNode() {} }),
        },
        { provide: ConfirmationDialog, useFactory: () => MockService(ConfirmationDialog, { deleteConfirmation() {} }) },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(EstimateGridComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set featureWBS with value retrieved from the state service', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(true);

    const fixture = TestBed.createComponent(EstimateGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.featureWbs).toBeTruthy();
  });

  it('should disable the delete button when no item was selected', () => {
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
    spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(true);
    spyOn(stateService, 'resetLastUserWbsNode').and.callFake(() => {});
    spyOn(stateService, 'resetUnassignedScheduleItems').and.callFake(() => {});

    const fixture = TestBed.createComponent(EstimateGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    let expected: boolean;
    component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
    component.gridOptions.onSelectionChanged({});

    expect(expected).toBeTruthy();
  });

  it('should enable the delete button when an item was selected', () => {
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
    spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(true);
    spyOn(stateService, 'resetLastUserWbsNode').and.callFake(() => {});
    spyOn(stateService, 'resetUnassignedScheduleItems').and.callFake(() => {});

    const fixture = TestBed.createComponent(EstimateGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    let expected: boolean;
    component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (expected = disabled));
    component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] });

    expect(expected).toBeFalsy();
  });

  it('should call estimatefacade.deleteEstimate if dialogResult is true', async () => {
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
    spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
    const deleteEstimateSpy = spyOn(estimatesFacade, 'deleteEstimate').and.callFake(() => {});

    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(true);
    spyOn(stateService, 'resetLastUserWbsNode').and.callFake(() => {});
    spyOn(stateService, 'resetUnassignedScheduleItems').and.callFake(() => {});

    const confirmationDialog: ConfirmationDialog = TestBed.inject(ConfirmationDialog);
    spyOn(confirmationDialog, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });

    const fixture = TestBed.createComponent(EstimateGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.deleteSelectedEstimate(<any>{ id: 'test' });

    await fixture.whenStable();

    expect(deleteEstimateSpy).toHaveBeenCalledWith('test', true);
  });

  it('should not call estimatefacade.deleteEstimate and deselect all rows if dialogResult is false', async () => {
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
    spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
    const deleteEstimateSpy = spyOn(estimatesFacade, 'deleteEstimate').and.callFake(() => {});

    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(true);
    spyOn(stateService, 'resetLastUserWbsNode').and.callFake(() => {});
    spyOn(stateService, 'resetUnassignedScheduleItems').and.callFake(() => {});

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

  describe('OnContentReady', () => {
    it('should prepare no data text on content ready', fakeAsync(() => {
      const grid = document.createElement('div');
      const noDataDiv = document.createElement('div');
      noDataDiv.className = 'dx-datagrid-nodata';
      noDataDiv.innerHTML = 'noDataText';
      grid.append(noDataDiv);

      const noDataContainerDiv = document.createElement('div');
      noDataContainerDiv.id = 'noDataContainer';
      noDataContainerDiv.innerHTML = 'noDataText';
      grid.append(noDataContainerDiv);

      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
        },
      };
      const service: EstimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(service, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(service, 'loaded$').and.returnValue(of(true));

      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureWBS$ = of(false);

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);
      fixture.detectChanges();

      tick(200);

      expect(noDataContainerDiv.innerText).toEqual('noDataText');
    }));

    it('should not prepare no data text on content ready', fakeAsync(() => {
      const grid = document.createElement('div');
      const noDataDiv = document.createElement('div');
      noDataDiv.className = 'dx-datagrid-nodata-demo';
      noDataDiv.innerHTML = 'noDataText';
      grid.append(noDataDiv);
      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
        },
      };
      const service: EstimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(service, 'allEstimates$').and.returnValue(of(estimates));
      spyOnProperty(service, 'loaded$').and.returnValue(of(true));

      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureWBS$ = of(false);

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      tick(100);

      expect(fixture.debugElement.query(By.css('.dx-datagrid-nodata'))).toEqual(null);
    }));

    it('createEstimate should set isCreateEstimatePopUpVisible to true and initialize estimateViewModel', () => {
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;
      component.user = 'EstimatorName';
      const expectedUser = new EstimateViewModel(component.user);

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
    it('should select an estimate when user double clicks and call resetLastUserWbsNode() if featureWbs is true', () => {
      const expectedEstimateid = 'testId';
      const fakeEvent = { data: { id: expectedEstimateid } };

      const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const selectEstimateSpy = spyOn(estimatesFacade, 'selectEstimate').and.callFake(() => {});

      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureWBS$ = of(true);
      spyOn(stateService, 'resetLastUserWbsNode').and.callFake(() => {});
      spyOn(stateService, 'resetUnassignedScheduleItems').and.callFake(() => {});

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onRowDblClick(fakeEvent);

      expect(stateService.resetUnassignedScheduleItems).toHaveBeenCalled();
      expect(selectEstimateSpy).toHaveBeenCalledWith(expectedEstimateid);
      expect(stateService.resetLastUserWbsNode).toHaveBeenCalled();
    });

    it('should select an estimate when user double clicks and not call resetLastUserWbsNode() if featureWbs is false', () => {
      const expectedEstimateid = 'testId';
      const fakeEvent = { data: { id: expectedEstimateid } };

      const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));
      const selectEstimateSpy = spyOn(estimatesFacade, 'selectEstimate').and.callFake(() => {});

      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureWBS$ = of(false);
      const resetLastUserWbsNodeSpy = spyOn(stateService, 'resetLastUserWbsNode').and.callFake(() => {});
      const resetUnassignedScheduleItemsSpy = spyOn(
        stateService,
        'resetUnassignedScheduleItems'
      ).and.callFake(() => {});

      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onRowDblClick(fakeEvent);

      expect(resetUnassignedScheduleItemsSpy).toHaveBeenCalled();
      expect(selectEstimateSpy).toHaveBeenCalledWith(expectedEstimateid);
      expect(resetLastUserWbsNodeSpy).not.toHaveBeenCalledWith();
    });
  });

  describe('onToolbarPreparing', () => {
    it('should add id for grid toolbar', () => {
      const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureWBS$ = of(true);

      const fixture = TestBed.createComponent(EstimateGridComponent);
      fixture.detectChanges();

      const args = <any>{ toolbarOptions: {} };
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      mepGrid.gridOptions.onToolbarPreparing(args);
      fixture.detectChanges();

      expect(args.toolbarOptions.elementAttr.id).toEqual('estimateGridToolbar');
    });

    [{ selectedRowsData: [{ id: '123456' }] }, { selectedRowsData: undefined }].forEach((selectedRows) => {
      it('should call deleteSelectedEstimate when delete button is clicked', () => {
        const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
        spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));
        spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(of(true));

        const stateService: StateService = TestBed.inject(StateService);
        stateService.featureWBS$ = of(true);

        const confirmationDialog: ConfirmationDialog = TestBed.inject(ConfirmationDialog);
        const deleteSpy = spyOn(confirmationDialog, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });

        const fixture = TestBed.createComponent(EstimateGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.mepGrid.dxGrid = <any>{
          instance: <any>{
            getRowIndexByKey: (key: string) => 1,
          },
        };
        component.gridOptions.onSelectionChanged(selectedRows);
        const item = component.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
        item.itemClicked(undefined);
        fixture.detectChanges();

        expect(deleteSpy).toHaveBeenCalled();
      });
    });
  });
});
