import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { EMPTY, of } from 'rxjs';
import { MockComponent, MockService } from 'ng-mocks';
import { StateService } from '@hcworkspace/takeoff/estimate/feature';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { TakeoffAuditTrailComponent } from './takeoff-audit-trail.component';
import { TakeoffAuditTrailGridComponent } from '../takeoff-audit-trail-grid/takeoff-audit-trail-grid.component';
import { By } from '@angular/platform-browser';
import { TakeoffDuplicateItemComponent } from '../takeoff-duplicate-item/takeoff-duplicate-item.component';
import { TakeoffReplaceItemComponent } from '../takeoff-audit-trail-item-replace/takeoff-audit-trail-item-replace.component';
import { TakeoffDuplicateAssemblyItemComponent } from '../takeoff-duplicate-assembly-item/takeoff-duplicate-assembly-item.component';
import { TakeoffAuditTrailAttachmentsComponent } from '@hcworkspace/takeoff/estimate/ui';
import { EditAssemblyPanelComponent } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';
import { TypicalsApi } from '@hcworkspace/hcui/typicals/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TakeoffDuplicateMultipleItemsComponent } from '../takeoff-duplicate-multiple-items/takeoff-duplicate-multiple-items.component';

describe('TakeoffAuditTrailComponent', () => {
  let component: TakeoffAuditTrailComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailComponent>;
  let takeoffFacade: EstimateTakeoffFacade;

  const estimateTakeoffStateServiceStub: StateService = <any>{
    get currency$() {
      return of();
    },
    get selectedEstimateId$() {
      return of('test');
    },
    toggleAttachmentsSlider() {},
    get currencySymbol$() {
      return of('US');
    },
    get estimateWbsTrees$() {
      return of(<any>[]);
    },
    get userId$() {
      return EMPTY;
    },
    get isTypicalsEnabled$() {
      return of(false);
    },
  };

  const typicalsApiStub: TypicalsApi = {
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
  };

  const takeoffOrchestratorApiStub = <TakeoffOrchestratorApi>{
    disconnectTakeoffHub(estimateId, userId) {},
    createTakeoffHubConnection(estimateId, userId) {},
  };

  const estimateItemServiceStub: EstimateLineItemService = <any>{
    getDataSourceConfiguration() {},
  };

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
        MockComponent(TakeoffDuplicateItemComponent),
        MockComponent(TakeoffDuplicateAssemblyItemComponent),
        MockComponent(TakeoffReplaceItemComponent),
        MockComponent(TakeoffAuditTrailAttachmentsComponent),
        MockComponent(EditAssemblyPanelComponent),
        MockComponent(TakeoffDuplicateMultipleItemsComponent),
      ],
      providers: [
        { provide: StateService, useValue: estimateTakeoffStateServiceStub },
        { provide: EstimateLineItemService, useFactory: () => estimateItemServiceStub },
        { provide: TakeoffOrchestratorApi, useFactory: () => takeoffOrchestratorApiStub },
        { provide: TypicalsApi, useFactory: () => typicalsApiStub },
        { provide: EstimateTakeoffFacade, useValue: takeoffFacade },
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
    const stateService: StateService = TestBed.inject(StateService);

    const estimateId = '12231-544324';
    jest.spyOn(stateService, 'selectedEstimateId$', 'get').mockReturnValue(of(estimateId));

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

  describe('Attachments', () => {
    it('should open the takeoff audit trail attachments slider panel when onShowAttachments is called', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const toggleAttachmentsSliderSpy = jest.spyOn(stateService, 'toggleAttachmentsSlider');

      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onShowAttachments(null);

      expect(toggleAttachmentsSliderSpy).toHaveBeenCalledWith(true);
    });

    it('should hide the takeoff audit trail attachments slider panel when onCancelForm is called', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const toggleAttachmentsSliderSpy = jest.spyOn(stateService, 'toggleAttachmentsSlider');

      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onCancelForm();

      expect(toggleAttachmentsSliderSpy).toHaveBeenCalledWith(false);
    });

    it('should hide the takeoff audit trail attachments slider panel when ngOnDestroy is called', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const toggleAttachmentsSliderSpy = jest.spyOn(stateService, 'toggleAttachmentsSlider');

      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.ngOnDestroy();

      expect(toggleAttachmentsSliderSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('Duplicate takeoff', () => {
    it('should open the duplicate assembly takeoff item panel when there is a selection for duplication', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      fixture.detectChanges();

      const auditTrailGrid = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailGridComponent))
        .injector.get(TakeoffAuditTrailGridComponent);

      // Act
      auditTrailGrid.duplicateSelectedRowClicked.emit(<any>{ id: 'item-id', isAssembly: true });
      fixture.detectChanges();

      const duplicateAssemblyPanel = fixture.debugElement
        .query(By.directive(TakeoffDuplicateAssemblyItemComponent))
        .injector.get(TakeoffDuplicateAssemblyItemComponent);

      expect(duplicateAssemblyPanel.isOpen).toBeTruthy();
    });

    it('should open the duplicate takeoff item panel if it is not an assembly', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const auditTrailGrid = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailGridComponent))
        .injector.get(TakeoffAuditTrailGridComponent);

      // Act
      auditTrailGrid.duplicateSelectedRowClicked.emit(<any>{ id: 'item-id', isAssembly: false });
      fixture.detectChanges();

      const duplicatePanel = fixture.debugElement
        .query(By.directive(TakeoffDuplicateItemComponent))
        .injector.get(TakeoffDuplicateItemComponent);

      expect(duplicatePanel.isOpen).toBeTruthy();
    });

    it('should set the item for duplication on the duplicate takeoff item panel', () => {
      const auditTrailGrid = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailGridComponent))
        .injector.get(TakeoffAuditTrailGridComponent);
      const duplicatePanelOpenSpy = jest.spyOn(component.duplicateItemPanelOpenChange, 'emit');

      // Act
      auditTrailGrid.duplicateSelectedRowClicked.emit(<any>{ description: 'item-description' });
      fixture.detectChanges();

      const duplicatePanel = fixture.debugElement
        .query(By.directive(TakeoffDuplicateItemComponent))
        .injector.get(TakeoffDuplicateItemComponent);

      duplicatePanel.isOpenChange.emit(true);

      expect(duplicatePanelOpenSpy).toHaveBeenCalledWith(true);
      expect(duplicatePanelOpenSpy).toHaveBeenCalledTimes(1);
      expect(duplicatePanel.duplicateItem).toEqual(<any>{ description: 'item-description' });
    });

    it('should clear the item for duplication when the duplication panel closes', () => {
      const auditTrailGrid = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailGridComponent))
        .injector.get(TakeoffAuditTrailGridComponent);
      const duplicatePanelOpenSpy = jest.spyOn(component.duplicateItemPanelOpenChange, 'emit');

      // Act
      auditTrailGrid.duplicateSelectedRowClicked.emit(<any>{ description: 'item-description' });
      fixture.detectChanges();

      const duplicatePanel = fixture.debugElement
        .query(By.directive(TakeoffDuplicateItemComponent))
        .injector.get(TakeoffDuplicateItemComponent);

      duplicatePanel.isOpenChange.emit(false);

      expect(duplicatePanelOpenSpy).toHaveBeenCalledWith(false);
      expect(duplicatePanelOpenSpy).toHaveBeenCalledTimes(1);
      expect(component.duplicateItem).toBeUndefined();
    });

    it('should set isDrawingSelectionEnabled=false for non-graphical estimates', () => {
      component = fixture.componentInstance;

      const auditTrailGrid = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailGridComponent))
        .injector.get(TakeoffAuditTrailGridComponent);
      // Act
      auditTrailGrid.duplicateSelectedRowClicked.emit(<any>{ description: 'item-description' });
      fixture.detectChanges();

      const duplicatePanel = fixture.debugElement
        .query(By.directive(TakeoffDuplicateItemComponent))
        .injector.get(TakeoffDuplicateItemComponent);

      expect(duplicatePanel.isDrawingSelectionEnabled).toBeFalsy();
    });

    it('should set isDrawingSelectionEnabled=true for graphical estimates', () => {
      component = fixture.componentInstance;
      component.hasGraphicalTakeoff = true;

      const auditTrailGrid = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailGridComponent))
        .injector.get(TakeoffAuditTrailGridComponent);
      // Act
      auditTrailGrid.duplicateSelectedRowClicked.emit(<any>{ description: 'item-description' });
      fixture.detectChanges();

      const duplicatePanel = fixture.debugElement
        .query(By.directive(TakeoffDuplicateItemComponent))
        .injector.get(TakeoffDuplicateItemComponent);

      expect(duplicatePanel.isDrawingSelectionEnabled).toBeTruthy();
    });

    it('should clear selection audit trail grid when duplication is success', () => {
      const auditTrailGrid = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailGridComponent))
        .injector.get(TakeoffAuditTrailGridComponent);
      auditTrailGrid.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };

      // Act
      auditTrailGrid.duplicateSelectedRowClicked.emit(<any>{ description: 'item-description' });
      fixture.detectChanges();

      const duplicatePanel = fixture.debugElement
        .query(By.directive(TakeoffDuplicateItemComponent))
        .injector.get(TakeoffDuplicateItemComponent);
      const deselectSpy = jest.spyOn(auditTrailGrid, 'clearRowSelection');
      const refreshAuditTrailSpy = jest.spyOn(component, 'refreshAuditTrail');
      duplicatePanel.duplicationSuccess.emit();

      expect(deselectSpy).toHaveBeenCalled();
      expect(refreshAuditTrailSpy).toHaveBeenCalled();
    });

    it('should refresh audit trail grid when duplication is success', () => {
      const auditTrailGrid = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailGridComponent))
        .injector.get(TakeoffAuditTrailGridComponent);
      auditTrailGrid.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };

      // Act
      auditTrailGrid.duplicateSelectedRowClicked.emit(<any>{ description: 'item-description' });
      fixture.detectChanges();

      const duplicatePanel = fixture.debugElement
        .query(By.directive(TakeoffDuplicateItemComponent))
        .injector.get(TakeoffDuplicateItemComponent);
      const refreshAuditTrailSpy = jest.spyOn(component, 'refreshAuditTrail');
      duplicatePanel.duplicationSuccess.emit();

      expect(refreshAuditTrailSpy).toHaveBeenCalled();
    });

    describe('TruEst_MultipleDuplicateAuditTrail', () => {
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

  describe('on Duplicate Success', () => {
    it('should refresh audit trail item grid, clear the row selection and reset duplicate successfully flag when onDuplicationSuccess() is called', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      const auditTrailGrid = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailGridComponent))
        .injector.get(TakeoffAuditTrailGridComponent);
      auditTrailGrid.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ clearRowSelection() {} } } };
      const clearRowSelectionSpy = jest.spyOn(auditTrailGrid, 'clearRowSelection');
      const refreshAuditTrailItemSpy = jest.spyOn(component, 'refreshAuditTrail');

      fixture.detectChanges();
      component.onDuplicationSuccess();

      expect(refreshAuditTrailItemSpy).toHaveBeenCalled();
      expect(clearRowSelectionSpy).toHaveBeenCalled();
      expect(takeoffFacade.resetIsDuplicatedSuccessfully).toHaveBeenCalled();
    });
  });

  describe('Replace takeoff', () => {
    it('should refresh audit trail item grid and clear the row selection when onReplacementSuccess() is called', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      const auditTrailGrid = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailGridComponent))
        .injector.get(TakeoffAuditTrailGridComponent);
      auditTrailGrid.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ clearRowSelection() {} } } };
      const clearRowSelectionSpy = jest.spyOn(auditTrailGrid, 'clearRowSelection');
      const refreshAuditTrailItemSpy = jest.spyOn(component, 'refreshAuditTrail');

      fixture.detectChanges();
      component.onReplacementSuccess();

      expect(refreshAuditTrailItemSpy).toHaveBeenCalled();
      expect(clearRowSelectionSpy).toHaveBeenCalled();
    });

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

    it('should clear selection audit trail item grid when replace is success', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      const auditTrailGrid = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailGridComponent))
        .injector.get(TakeoffAuditTrailGridComponent);
      auditTrailGrid.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };

      // Act
      auditTrailGrid.replaceSelectedRowClicked.emit(<any>{ description: 'item-description' });
      fixture.detectChanges();

      const replacePanel = fixture.debugElement
        .query(By.directive(TakeoffReplaceItemComponent))
        .injector.get(TakeoffReplaceItemComponent);
      const deselectSpy = jest.spyOn(auditTrailGrid, 'clearRowSelection');
      const refreshAuditTrailItemSpy = jest.spyOn(component, 'refreshAuditTrail');
      replacePanel.replacementSuccess.emit();

      expect(deselectSpy).toHaveBeenCalled();
      expect(refreshAuditTrailItemSpy).toHaveBeenCalled();
    });

    it('should refresh audit trail item grid when replace is success', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      const auditTrailGrid = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailGridComponent))
        .injector.get(TakeoffAuditTrailGridComponent);
      auditTrailGrid.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };

      // Act
      auditTrailGrid.replaceSelectedRowClicked.emit(<any>{ description: 'item-description' });
      fixture.detectChanges();

      const replacePanel = fixture.debugElement
        .query(By.directive(TakeoffReplaceItemComponent))
        .injector.get(TakeoffReplaceItemComponent);
      const refreshAuditTrailItemSpy = jest.spyOn(component, 'refreshAuditTrail');
      replacePanel.replacementSuccess.emit();

      expect(refreshAuditTrailItemSpy).toHaveBeenCalled();
    });
  });

  it('should refresh audit trail grid and clear the row selection when onReplacementSuccess() is called', () => {
    const auditTrailGrid = fixture.debugElement
      .query(By.directive(TakeoffAuditTrailGridComponent))
      .injector.get(TakeoffAuditTrailGridComponent);
    auditTrailGrid.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ clearRowSelection() {} } } };
    const clearRowSelectionSpy = jest.spyOn(auditTrailGrid, 'clearRowSelection');
    const refreshAuditTrailSpy = jest.spyOn(component, 'refreshAuditTrail');

    fixture.detectChanges();
    component.onReplacementSuccess();

    expect(refreshAuditTrailSpy).toHaveBeenCalled();
    expect(clearRowSelectionSpy).toHaveBeenCalled();
  });

  it('should emit selectedItemId event with the selected line item id on onSelectItemId', () => {
    const eventMock = <any>{
      id: '123456',
    };

    const selectedItemId = jest.spyOn(component.selectedItemId, 'emit');
    component.onSelectItemId(eventMock);

    fixture.detectChanges();

    expect(selectedItemId).toHaveBeenCalledWith(eventMock);
  });

  it('should call createTakeoffHubConnection with the selectedEstimateId and userId when is not a graphical takeoff', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const takeoffOrchestratorApi: TakeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
    const selectedEstimateId = 'estimate112';
    const userId = 'userId1';
    jest.spyOn(stateService, 'selectedEstimateId$', 'get').mockReturnValue(of(selectedEstimateId));
    jest.spyOn(stateService, 'userId$', 'get').mockReturnValue(of(userId));

    const createTakeoffHubConnectionSpy = jest.spyOn(takeoffOrchestratorApi, 'createTakeoffHubConnection');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    component.hasGraphicalTakeoff = false;
    fixture.detectChanges();

    expect(createTakeoffHubConnectionSpy).toHaveBeenCalledWith(selectedEstimateId, userId);
    expect(createTakeoffHubConnectionSpy).toHaveBeenCalledTimes(1);
  });

  it(`should not call createTakeoffHubConnection hasGraphicalTakeoff is true`, () => {
    jest.clearAllMocks();
    const stateService: StateService = TestBed.inject(StateService);
    const takeoffOrchestratorApi: TakeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
    jest.spyOn(stateService, 'selectedEstimateId$', 'get').mockReturnValue(of('estimate112'));
    jest.spyOn(stateService, 'userId$', 'get').mockReturnValue(of('userId1'));
    const createTakeoffHubConnectionSpy = jest.spyOn(takeoffOrchestratorApi, 'createTakeoffHubConnection');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    component.hasGraphicalTakeoff = true;
    fixture.detectChanges();

    expect(createTakeoffHubConnectionSpy).not.toHaveBeenCalled();
  });

  describe('onDestroy', () => {
    it('should call disconnectTakeoffHub with the selectedEstimateId and userId when it is not a graphical takeoff', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const takeoffOrchestratorApi: TakeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      const selectedEstimateId = 'estimate112';
      const userId = 'userId1';
      jest.spyOn(stateService, 'selectedEstimateId$', 'get').mockReturnValue(of(selectedEstimateId));
      jest.spyOn(stateService, 'userId$', 'get').mockReturnValue(of(userId));
      const disconnectTakeoffHubSpy = jest.spyOn(takeoffOrchestratorApi, 'disconnectTakeoffHub');

      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      component.hasGraphicalTakeoff = false;
      fixture.detectChanges();

      component.ngOnDestroy();

      expect(disconnectTakeoffHubSpy).toHaveBeenCalledWith(selectedEstimateId, userId);
      expect(disconnectTakeoffHubSpy).toHaveBeenCalledTimes(1);
    });

    it(`should not call disconnectTakeoffHub when hasGraphicalTakeoff is true`, () => {
      jest.clearAllMocks();
      const stateService: StateService = TestBed.inject(StateService);
      const takeoffOrchestratorApi: TakeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      jest.spyOn(stateService, 'selectedEstimateId$', 'get').mockReturnValue(of('estimate112'));
      jest.spyOn(stateService, 'userId$', 'get').mockReturnValue(of('userId1'));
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
    const stateService: StateService = TestBed.inject(StateService);
    jest.spyOn(stateService, 'isTypicalsEnabled$', 'get').mockReturnValue(of(true));

    const typicalsApi: TypicalsApi = TestBed.inject(TypicalsApi);
    jest.spyOn(typicalsApi, 'isTypicalSuccessfullyCreated$', 'get').mockReturnValue(of(true));
    jest.spyOn(typicalsApi, 'resetTypical');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    const refreshGridSpy = jest.spyOn(component, 'refreshAuditTrail');
    component.alive = true;

    fixture.detectChanges();

    expect(refreshGridSpy).toHaveBeenCalled();
    expect(typicalsApi.resetTypical).toHaveBeenCalled();
  });

  it('should refresh audit trail grid and reset typical when typicalsFeature is ON and items were successfully added to a typical', () => {
    const stateService: StateService = TestBed.inject(StateService);
    jest.spyOn(stateService, 'isTypicalsEnabled$', 'get').mockReturnValue(of(true));

    const typicalsApi: TypicalsApi = TestBed.inject(TypicalsApi);
    jest.spyOn(typicalsApi, 'itemsSuccesfullyAddedToTypical$', 'get').mockReturnValue(of(true));
    jest.spyOn(typicalsApi, 'resetTypical');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    const refreshGridSpy = jest.spyOn(component, 'refreshAuditTrail');
    component.alive = true;

    fixture.detectChanges();

    expect(refreshGridSpy).toHaveBeenCalled();
    expect(typicalsApi.resetTypical).toHaveBeenCalled();
  });

  it('should refresh audit trail grid and reset typical when typicalsFeature is ON and typical was successfully updated', () => {
    const stateService: StateService = TestBed.inject(StateService);
    jest.spyOn(stateService, 'isTypicalsEnabled$', 'get').mockReturnValue(of(true));

    const typicalsApi: TypicalsApi = TestBed.inject(TypicalsApi);
    jest.spyOn(typicalsApi, 'isTypicalSuccessfullyUpdated$', 'get').mockReturnValue(of(true));
    jest.spyOn(typicalsApi, 'resetTypical');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    const refreshGridSpy = jest.spyOn(component, 'refreshAuditTrail');
    component.alive = true;

    fixture.detectChanges();

    expect(refreshGridSpy).toHaveBeenCalled();
    expect(typicalsApi.resetTypical).toHaveBeenCalled();
  });
});
