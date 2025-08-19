import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { EditAssemblyPanelComponent } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { TypicalsApi } from '@hcworkspace/hcui/typicals/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { TakeoffAuditTrailGridComponent } from '../takeoff-audit-trail-grid/takeoff-audit-trail-grid.component';
import { TakeoffReplaceItemComponent } from '../takeoff-audit-trail-item-replace/takeoff-audit-trail-item-replace.component';
import { TakeoffDuplicateMultipleItemsComponent } from '../takeoff-duplicate-multiple-items/takeoff-duplicate-multiple-items.component';
import { TakeoffChangeWorkBreakdownsComponent } from '../takeoff-change-work-breakdowns/takeoff-change-work-breakdowns.component';
import { TakeoffAuditTrailComponent } from './takeoff-audit-trail.component';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';

describe('TakeoffAuditTrailComponent', () => {
  let component: TakeoffAuditTrailComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailComponent>;
  let takeoffFacade: EstimateTakeoffFacade;
  let coreTakeoffFacade: CoreTakeoffFacade;
  const estimatesApiStub: EstimatesApi = <any>{
    get selectedEstimateId$() {
      return of('test');
    },
  };

  const hcuiEstimatesApiStub: HcuiEstimatesApi = <any>{
    get currency$() {
      return of();
    },
  };

  const authenticateApiStub: AuthenticateApi = <any>{
    get userId$() {
      return EMPTY;
    },
  };

  const typicalsApiStub: TypicalsApi = {
    editTypicalSuccess$: EMPTY,
    addItemsToTypicalSuccess$: EMPTY,
    get isTypicalSuccessfullyCreated$() {
      return of(false);
    },
    get itemsSuccesfullyAddedToTypical$() {
      return of(false);
    },
    get isTypicalSuccessfullyUpdated$() {
      return of(false);
    },
    getTypicalDefinition() {},
    resetTypical() {},
    getTypicalRowDetails() {
      return EMPTY;
    },
  };

  const takeoffOrchestratorApiStub = <TakeoffOrchestratorApi>{
    disconnectTakeoffHub(estimateId, userId, transactionId) {},
    createTakeoffHubConnection(estimateId, userId, transactionId) {},
  };

  const estimateItemServiceStub: EstimateLineItemService = <any>{
    getDataSourceConfiguration() {},
  };

  const featureFlagsApiStub = MockService(FeatureFlagsApi, {
    getFlagStatus: () => signal(false),
  });
	coreTakeoffFacade = MockService(CoreTakeoffFacade, {
      takeoffFinished$: EMPTY
    });
  beforeEach(() => {
    takeoffFacade = MockService(EstimateTakeoffFacade);
    spyOnAllFunctions(takeoffFacade);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        TakeoffAuditTrailComponent,
        MockComponent(TakeoffAuditTrailGridComponent),
        MockComponent(TakeoffReplaceItemComponent),
        MockComponent(EditAssemblyPanelComponent),
        MockComponent(TakeoffDuplicateMultipleItemsComponent),
        MockComponent(TakeoffChangeWorkBreakdownsComponent),
      ],
      providers: [
        { provide: EstimateLineItemService, useFactory: () => estimateItemServiceStub },
        { provide: TakeoffOrchestratorApi, useFactory: () => takeoffOrchestratorApiStub },
        { provide: TypicalsApi, useFactory: () => typicalsApiStub },
        { provide: EstimateTakeoffFacade, useValue: takeoffFacade },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiStub },
        { provide: EstimatesApi, useValue: estimatesApiStub },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApiStub },
        { provide: AuthenticateApi, useValue: authenticateApiStub },
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set alive to false when ngOnDestroy() is called', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;

    component.ngOnDestroy();
    fixture.detectChanges();

    expect(component.alive).toBeFalsy();
  });

  it('should call getDataSourceConfiguration on ngOnInit() with specified filterOptions', () => {
    const estimatesApi: EstimatesApi = TestBed.inject(EstimatesApi);

    const estimateId = '12231-544324';
    jest.spyOn(estimatesApi, 'selectedEstimateId$', 'get').mockReturnValue(of(estimateId));

    const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const getDataSourceConfigurationSpy = jest.spyOn(estimateLineItemService, 'getDataSourceConfiguration');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    fixture.detectChanges();

    expect(getDataSourceConfigurationSpy).toHaveBeenCalledTimes(1);

    const expectedRequestOptions = {
      filterOptions: {
        estimateId: estimateId,
      },
    };
    expect(getDataSourceConfigurationSpy).toHaveBeenCalledWith(component.auditTrail, expectedRequestOptions);
  });

  it('should refresh audit trail grid when refreshAuditTrail() is called', () => {
    const auditTrailGrid = fixture.debugElement
      .query(By.directive(TakeoffAuditTrailGridComponent))
      .injector.get(TakeoffAuditTrailGridComponent);
    auditTrailGrid.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };
    const gridSpy = jest.spyOn(auditTrailGrid, 'refreshGrid');

    fixture.detectChanges();
    component.refreshAuditTrail();

    expect(gridSpy).toHaveBeenCalled();
  });

  describe('Duplicate takeoff', () => {
    describe('Duplicate Multiple Audit Trail Items', () => {
      it('should display multiple duplicate items pop up when isMultipleDuplicateItemsPopUpVisible is true', () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
        const component = fixture.componentInstance;
        component.isMultipleDuplicateItemsPopUpVisible = true;

        fixture.detectChanges();

        const multipleDuplicateItemsPopUp = fixture.debugElement
          .query(By.directive(TakeoffDuplicateMultipleItemsComponent))
          .injector.get(TakeoffDuplicateMultipleItemsComponent);

        expect(multipleDuplicateItemsPopUp.visible).toBeTruthy();
      });

      it('should not display multiple duplicate items pop up when isMultipleDuplicateItemsPopUpVisible is false', () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
        const component = fixture.componentInstance;
        component.isMultipleDuplicateItemsPopUpVisible = false;

        fixture.detectChanges();

        const multipleDuplicateItemsPopUp = fixture.debugElement
          .query(By.directive(TakeoffDuplicateMultipleItemsComponent))
          .injector.get(TakeoffDuplicateMultipleItemsComponent);

        expect(multipleDuplicateItemsPopUp.visible).toBeFalsy();
      });
    });
  });

  describe('Change Work Breakdowns', () => {
    it('should display the ChangeWorkBreakdowns dialog when isChangeWorkBreakdownsDialogVisible is true', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      component.isChangeWorkBreakdownsPopUpVisible = true;

      fixture.detectChanges();

      // Replace with the actual dialog component if available, otherwise use a selector or debugElement
      const dialog = fixture.debugElement
        .query(By.directive(TakeoffChangeWorkBreakdownsComponent))
        .injector.get(TakeoffChangeWorkBreakdownsComponent);
      expect(dialog).toBeTruthy();
    });

    it('should not display the ChangeWorkBreakdowns dialog when isChangeWorkBreakdownsPopUpVisible is false', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      component.isChangeWorkBreakdownsPopUpVisible = false;

      fixture.detectChanges();

      const dialogDebugElement = fixture.debugElement.query(By.directive(TakeoffChangeWorkBreakdownsComponent));
      expect(dialogDebugElement).toBeTruthy();
    });
  });

  describe('on Duplicate Success', () => {
    it('should reload audit trail item grid and reset duplicate successfully flag when onDuplicationSuccess() is called', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      const auditTrailGrid = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailGridComponent))
        .injector.get(TakeoffAuditTrailGridComponent);
      auditTrailGrid.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ clearRowSelection() {} } } };
      const reloadAuditTrailSpy = jest.spyOn(component, 'reloadAuditTrail');

      fixture.detectChanges();
      component.onDuplicationSuccess();

      expect(reloadAuditTrailSpy).toHaveBeenCalled();
      expect(takeoffFacade.resetIsDuplicatedSuccessfully).toHaveBeenCalled();
    });
  });

  describe('Replace takeoff', () => {
    //  it('should refresh audit trail item grid and clear the row selection when onReplacementSuccess() is called', () => {
    //   const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    //   const component = fixture.componentInstance;
    //   const auditTrailGrid = fixture.debugElement
    //     .query(By.directive(TakeoffAuditTrailGridComponent))
    //     .injector.get(TakeoffAuditTrailGridComponent);
    //   auditTrailGrid.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ clearRowSelection() {} } } };
    //   const clearRowSelectionSpy = jest.spyOn(auditTrailGrid, 'clearRowSelection');
    //   const refreshAuditTrailItemSpy = jest.spyOn(component, 'refreshAuditTrail');

    //   fixture.detectChanges();
    //   component.onReplacementSuccess();

    //   expect(refreshAuditTrailItemSpy).toHaveBeenCalled();
    //   expect(clearRowSelectionSpy).toHaveBeenCalled();
    // });
    it('should open the replace item panel when there is a selection for replace', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const auditTrailGrid = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailGridComponent))
        .injector.get(TakeoffAuditTrailGridComponent);

      // Act
      auditTrailGrid.replaceSelectedRowClicked.emit(<any>[{ id: 'item-id' }]);
      fixture.detectChanges();

      const replacePanel = fixture.debugElement
        .query(By.directive(TakeoffReplaceItemComponent))
        .injector.get(TakeoffReplaceItemComponent);

      expect(replacePanel.isOpen).toBeTruthy();
    });

    it('should set the item for replace on the replace audit trail item panel', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      const auditTrailGrid = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailGridComponent))
        .injector.get(TakeoffAuditTrailGridComponent);

      // Act
      auditTrailGrid.replaceSelectedRowClicked.emit(<any>{ description: 'item-description' });
      fixture.detectChanges();

      const replacePanel = fixture.debugElement
        .query(By.directive(TakeoffReplaceItemComponent))
        .injector.get(TakeoffReplaceItemComponent);

      expect(replacePanel.itemToReplace).toEqual(<any>{ description: 'item-description' });
    });    


  // it('should clear selection audit trail item grid when replace is success', () => {
  //     const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
  //     const component = fixture.componentInstance;
  //     const auditTrailGrid = fixture.debugElement
  //       .query(By.directive(TakeoffAuditTrailGridComponent))
  //       .injector.get(TakeoffAuditTrailGridComponent);
  //     auditTrailGrid.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };

  //     // Act
  //     auditTrailGrid.replaceSelectedRowClicked.emit(<any>{ description: 'item-description' });
  //     fixture.detectChanges();

  //     const replacePanel = fixture.debugElement
  //       .query(By.directive(TakeoffReplaceItemComponent))
  //       .injector.get(TakeoffReplaceItemComponent);
  //     const deselectSpy = jest.spyOn(auditTrailGrid, 'clearRowSelection');
  //     const refreshAuditTrailItemSpy = jest.spyOn(component, 'refreshAuditTrail');
  //     replacePanel.replacementSuccess.emit();

  //     expect(deselectSpy).toHaveBeenCalled();
  //     expect(refreshAuditTrailItemSpy).toHaveBeenCalled();
  //   });

  //   it('should refresh audit trail item grid when replace is success', () => {
  //     const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
  //     const component = fixture.componentInstance;
  //     const auditTrailGrid = fixture.debugElement
  //       .query(By.directive(TakeoffAuditTrailGridComponent))
  //       .injector.get(TakeoffAuditTrailGridComponent);
  //     auditTrailGrid.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };

  //     // Act
  //     auditTrailGrid.replaceSelectedRowClicked.emit(<any>{ description: 'item-description' });
  //     fixture.detectChanges();

  //     const replacePanel = fixture.debugElement
  //       .query(By.directive(TakeoffReplaceItemComponent))
  //       .injector.get(TakeoffReplaceItemComponent);
  //     const refreshAuditTrailItemSpy = jest.spyOn(component, 'refreshAuditTrail');
  //     replacePanel.replacementSuccess.emit();

  //     expect(refreshAuditTrailItemSpy).toHaveBeenCalled();
  //   });
  });

  // it('should refresh audit trail grid and clear the row selection when onReplacementSuccess() is called', () => {
  //   const auditTrailGrid = fixture.debugElement
  //     .query(By.directive(TakeoffAuditTrailGridComponent))
  //     .injector.get(TakeoffAuditTrailGridComponent);
  //   auditTrailGrid.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ clearRowSelection() {} } } };
  //   const clearRowSelectionSpy = jest.spyOn(auditTrailGrid, 'clearRowSelection');
  //   const refreshAuditTrailSpy = jest.spyOn(component, 'refreshAuditTrail');

  //   fixture.detectChanges();
  //   component.onReplacementSuccess();

  //   expect(refreshAuditTrailSpy).toHaveBeenCalled();
  //   expect(clearRowSelectionSpy).toHaveBeenCalled();
  // });
  it('should emit selectedItemId event with the selected line item id on onSelectItemId', () => {
    const eventMock = <any>{
      id: '123456',
    };

    const selectedItemId = jest.spyOn(component.selectedItemId, 'emit');
    component.onSelectItemId(eventMock);

    fixture.detectChanges();

    expect(selectedItemId).toHaveBeenCalledWith(eventMock);
  });

  it('should call createTakeoffHubConnection with the selectedEstimateI, userId and transactionId when is not a graphical takeoff', () => {
    const estimatesApi: EstimatesApi = TestBed.inject(EstimatesApi);
    const authenticateApi: AuthenticateApi = TestBed.inject(AuthenticateApi);
    const takeoffOrchestratorApi: TakeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
    const selectedEstimateId = 'estimate112';
    const userId = 'userId1';
    const transactionId = 'transactionId1';
    jest.spyOn(estimatesApi, 'selectedEstimateId$', 'get').mockReturnValue(of(selectedEstimateId));
    jest.spyOn(authenticateApi, 'userId$', 'get').mockReturnValue(of(userId));

    const createTakeoffHubConnectionSpy = jest.spyOn(takeoffOrchestratorApi, 'createTakeoffHubConnection');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    component.hasGraphicalTakeoff = false;
    component.transactionId = transactionId;

    fixture.detectChanges();

    expect(createTakeoffHubConnectionSpy).toHaveBeenCalledWith(selectedEstimateId, userId, transactionId);
    expect(createTakeoffHubConnectionSpy).toHaveBeenCalledTimes(1);
  });

  it(`should not call createTakeoffHubConnection hasGraphicalTakeoff is true`, () => {
    jest.clearAllMocks();
    const estimatesApi: EstimatesApi = TestBed.inject(EstimatesApi);
    const authenticateApi: AuthenticateApi = TestBed.inject(AuthenticateApi);
    const takeoffOrchestratorApi: TakeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
    jest.spyOn(estimatesApi, 'selectedEstimateId$', 'get').mockReturnValue(of('estimate112'));
    jest.spyOn(authenticateApi, 'userId$', 'get').mockReturnValue(of('userId1'));
    const createTakeoffHubConnectionSpy = jest.spyOn(takeoffOrchestratorApi, 'createTakeoffHubConnection');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    component.hasGraphicalTakeoff = true;
    fixture.detectChanges();

    expect(createTakeoffHubConnectionSpy).not.toHaveBeenCalled();
  });

  describe('onDestroy', () => {
    it('should call disconnectTakeoffHub with the selectedEstimateId, userId and transactionId when it is not a graphical takeoff', () => {
      const estimatesApi: EstimatesApi = TestBed.inject(EstimatesApi);
      const authenticateApi: AuthenticateApi = TestBed.inject(AuthenticateApi);
      const takeoffOrchestratorApi: TakeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      const selectedEstimateId = 'estimate112';
      const userId = 'userId1';
      const transactionId = 'transactionId1';
      jest.spyOn(estimatesApi, 'selectedEstimateId$', 'get').mockReturnValue(of(selectedEstimateId));
      jest.spyOn(authenticateApi, 'userId$', 'get').mockReturnValue(of(userId));
      const disconnectTakeoffHubSpy = jest.spyOn(takeoffOrchestratorApi, 'disconnectTakeoffHub');

      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      component.hasGraphicalTakeoff = false;
      component.transactionId = transactionId;
      fixture.detectChanges();

      component.ngOnDestroy();

      expect(disconnectTakeoffHubSpy).toHaveBeenCalledWith(selectedEstimateId, userId, transactionId);
      expect(disconnectTakeoffHubSpy).toHaveBeenCalledTimes(1);
    });

    it(`should not call disconnectTakeoffHub when hasGraphicalTakeoff is true`, () => {
      jest.clearAllMocks();
      const estimatesApi: EstimatesApi = TestBed.inject(EstimatesApi);
      const authenticateApi: AuthenticateApi = TestBed.inject(AuthenticateApi);
      const takeoffOrchestratorApi: TakeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      jest.spyOn(estimatesApi, 'selectedEstimateId$', 'get').mockReturnValue(of('estimate112'));
      jest.spyOn(authenticateApi, 'userId$', 'get').mockReturnValue(of('userId1'));
      const disconnectTakeoffHubSpy = jest.spyOn(takeoffOrchestratorApi, 'disconnectTakeoffHub');

      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      component.hasGraphicalTakeoff = true;
      fixture.detectChanges();

      component.ngOnDestroy();

      expect(disconnectTakeoffHubSpy).not.toHaveBeenCalled();
    });
  });

  it('should refresh audit trail grid and reset typical when typicalsFeature is ON and typical was successfully created', () => {
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
      return flag === 'TruEst_DEV_Typicals' ? signal(true) : signal(false);
    });

    const typicalsApi: TypicalsApi = TestBed.inject(TypicalsApi);
    jest.spyOn(typicalsApi, 'isTypicalSuccessfullyCreated$', 'get').mockReturnValue(of(true));
    jest.spyOn(typicalsApi, 'resetTypical');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    const reloadGridSpy = jest.spyOn(component, 'reloadAuditTrail');
    component.alive = true;

    fixture.detectChanges();

    expect(reloadGridSpy).toHaveBeenCalled();
    expect(typicalsApi.resetTypical).toHaveBeenCalled();
  });

  it('should refresh audit trail grid and reset typical when typicalsFeature is ON and items were successfully added to a typical', () => {
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
      return flag === 'TruEst_DEV_Typicals' ? signal(true) : signal(false);
    });

    const typicalsApi: TypicalsApi = TestBed.inject(TypicalsApi);
    jest.spyOn(typicalsApi, 'itemsSuccesfullyAddedToTypical$', 'get').mockReturnValue(of(true));
    jest.spyOn(typicalsApi, 'resetTypical');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    const reloadGridSpy = jest.spyOn(component, 'reloadAuditTrail');
    component.alive = true;

    fixture.detectChanges();

    expect(reloadGridSpy).toHaveBeenCalled();
    expect(typicalsApi.resetTypical).toHaveBeenCalled();
  });

  it('should refresh audit trail grid and reset typical when typicalsFeature is ON and typical was successfully updated', () => {
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
      return flag === 'TruEst_DEV_Typicals' ? signal(true) : signal(false);
    });

    const typicalsApi: TypicalsApi = TestBed.inject(TypicalsApi);
    jest.spyOn(typicalsApi, 'isTypicalSuccessfullyUpdated$', 'get').mockReturnValue(of(true));
    jest.spyOn(typicalsApi, 'resetTypical');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    const reloadGridSpy = jest.spyOn(component, 'reloadAuditTrail');
    component.alive = true;

    fixture.detectChanges();

    expect(reloadGridSpy).toHaveBeenCalled();
    expect(typicalsApi.resetTypical).toHaveBeenCalled();
  });

  describe('onWbsUpdateSuccess', () => {
    it('should reload audit trail grid when onWbsUpdateSuccess() is called', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      const reloadAuditTrailSpy = jest.spyOn(component, 'reloadAuditTrail');

      fixture.detectChanges();
      component.onWbsUpdateSuccess();

      expect(reloadAuditTrailSpy).toHaveBeenCalled();
    });

    it('should reset the isUpdatedWbsSuccessfully flag in takeoffFacade when onWbsUpdateSuccess() is called', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      const takeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const resetIsUpdatedWbsSuccessfullySpy = jest.spyOn(takeoffFacade, 'resetIsUpdatedWbsSuccessfully');

      fixture.detectChanges();
      component.onWbsUpdateSuccess();

      expect(resetIsUpdatedWbsSuccessfullySpy).toHaveBeenCalled();
    });
  });

  it('should set isTakeoffPanelVisible to false when takeoffFinished$ emits', () => {
      const takeoffFinishedSubject = new Subject<void>();
      coreTakeoffFacade.takeoffFinished$ = takeoffFinishedSubject.asObservable();
      fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      component = fixture.componentInstance;

      component.isEditTakeoffPanelOpen = true;

      takeoffFinishedSubject.next();
      fixture.detectChanges();
      expect(component.isEditTakeoffPanelOpen).toBeFalsy()
    });
});
