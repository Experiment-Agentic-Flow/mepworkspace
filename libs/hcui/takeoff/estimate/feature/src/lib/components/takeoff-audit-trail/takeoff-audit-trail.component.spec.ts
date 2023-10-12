import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { EMPTY, of } from 'rxjs';
import { MockComponent } from 'ng-mocks';
import { EditAssemblyPanelComponent, StateService } from '@hcworkspace/takeoff/estimate/feature';
import { EstimateLineItemService } from '@hcworkspace/takeoff/estimate/data-access';
import { TakeoffAuditTrailComponent } from './takeoff-audit-trail.component';
import { TakeoffAuditTrailGridComponent } from '../takeoff-audit-trail-grid/takeoff-audit-trail-grid.component';
import { By } from '@angular/platform-browser';
import { TakeoffDuplicateItemComponent } from '../takeoff-duplicate-item/takeoff-duplicate-item.component';
import { TakeoffReplaceItemComponent } from '../takeoff-audit-trail-item-replace/takeoff-audit-trail-item-replace.component';
import { TakeoffDuplicateAssemblyItemComponent } from '../takeoff-duplicate-assembly-item/takeoff-duplicate-assembly-item.component';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffAuditTrailAttachmentsComponent } from '@hcworkspace/takeoff/estimate/ui';
import { HcuiTakeoffAssembliesFeatureModule } from '@hcworkspace/hcui/takeoff/assemblies/feature';

describe('TakeoffAuditTrailComponent', () => {
  let component: TakeoffAuditTrailComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailComponent>;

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
    createTakeoffHubConnection: () => { },
    disconnectTakeoffHub: () => { },
    get isDeleteTakeoffSagaEnabled$() {
      return EMPTY;
    },
    get userId$() {
      return EMPTY;
    }
  };

  const estimateItemServiceStub: EstimateLineItemService = <any>{
    getDataSourceConfiguration() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        TakeoffAuditTrailComponent,
        MockComponent(TakeoffAuditTrailGridComponent),
        MockComponent(TakeoffDuplicateItemComponent),
        MockComponent(TakeoffDuplicateAssemblyItemComponent),
        MockComponent(TakeoffReplaceItemComponent),
        MockComponent(TakeoffAuditTrailAttachmentsComponent),
        MockComponent(EditAssemblyPanelComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useValue: estimateTakeoffStateServiceStub },
        { provide: EstimateLineItemService, useFactory: () => estimateItemServiceStub },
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
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of(estimateId));

    const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const getDataSourceConfigurationSpy = spyOn(estimateLineItemService, 'getDataSourceConfiguration');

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
    const gridSpy = spyOn(auditTrailGrid, 'refreshGrid');

    fixture.detectChanges();
    component.refreshAuditTrail();

    expect(gridSpy).toHaveBeenCalled();
  });

  describe('onRemoveRow', () => {
    it('should emit removeRow event with the estimateLineitem', () => {
      const eventMock = <any>{
        id: '123456',
        itemDescription: 'Test description',
      };

      const removeRowSpy = spyOn(component.removeRow, 'emit');
      component.onRemoveRow(eventMock);

      fixture.detectChanges();

      expect(removeRowSpy).toHaveBeenCalledWith(eventMock);
    });
  });

  describe('Attachments', () => {
    it('should open the takeoff audit trail attachments slider panel when onShowAttachments is called', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const toggleAttachmentsSliderSpy = spyOn(stateService, 'toggleAttachmentsSlider');

      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onShowAttachments(null);

      expect(toggleAttachmentsSliderSpy).toHaveBeenCalledWith(true);
    });

    it('should hide the takeoff audit trail attachments slider panel when onCancelForm is called', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const toggleAttachmentsSliderSpy = spyOn(stateService, 'toggleAttachmentsSlider');

      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onCancelForm();

      expect(toggleAttachmentsSliderSpy).toHaveBeenCalledWith(false);
    });

    it('should hide the takeoff audit trail attachments slider panel when ngOnDestroy is called', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const toggleAttachmentsSliderSpy = spyOn(stateService, 'toggleAttachmentsSlider');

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
      const duplicatePanelOpenSpy = spyOn(component.duplicateItemPanelOpenChange, 'emit');

      // Act
      auditTrailGrid.duplicateSelectedRowClicked.emit(<any>{ description: 'item-description' });
      fixture.detectChanges();

      const duplicatePanel = fixture.debugElement
        .query(By.directive(TakeoffDuplicateItemComponent))
        .injector.get(TakeoffDuplicateItemComponent);

      duplicatePanel.isOpenChange.emit(true);

      expect(duplicatePanelOpenSpy).toHaveBeenCalledOnceWith(true);
      expect(duplicatePanel.duplicateItem).toEqual(<any>{ description: 'item-description' });
    });

    it('should clear the item for duplication when the duplication panel closes', () => {
      const auditTrailGrid = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailGridComponent))
        .injector.get(TakeoffAuditTrailGridComponent);
      const duplicatePanelOpenSpy = spyOn(component.duplicateItemPanelOpenChange, 'emit');

      // Act
      auditTrailGrid.duplicateSelectedRowClicked.emit(<any>{ description: 'item-description' });
      fixture.detectChanges();

      const duplicatePanel = fixture.debugElement
        .query(By.directive(TakeoffDuplicateItemComponent))
        .injector.get(TakeoffDuplicateItemComponent);

      duplicatePanel.isOpenChange.emit(false);

      expect(duplicatePanelOpenSpy).toHaveBeenCalledOnceWith(false);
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
      const deselectSpy = spyOn(auditTrailGrid, 'clearRowSelection');
      const refreshAuditTrailSpy = spyOn(component, 'refreshAuditTrail');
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
      const refreshAuditTrailSpy = spyOn(component, 'refreshAuditTrail');
      duplicatePanel.duplicationSuccess.emit();

      expect(refreshAuditTrailSpy).toHaveBeenCalled();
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
      const clearRowSelectionSpy = spyOn(auditTrailGrid, 'clearRowSelection');
      const refreshAuditTrailItemSpy = spyOn(component, 'refreshAuditTrail');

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
      const deselectSpy = spyOn(auditTrailGrid, 'clearRowSelection');
      const refreshAuditTrailItemSpy = spyOn(component, 'refreshAuditTrail');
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
      const refreshAuditTrailItemSpy = spyOn(component, 'refreshAuditTrail');
      replacePanel.replacementSuccess.emit();

      expect(refreshAuditTrailItemSpy).toHaveBeenCalled();
    });
  });

  it('should refresh audit trail grid and clear the row selection when onReplacementSuccess() is called', () => {
    const auditTrailGrid = fixture.debugElement
      .query(By.directive(TakeoffAuditTrailGridComponent))
      .injector.get(TakeoffAuditTrailGridComponent);
    auditTrailGrid.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ clearRowSelection() {} } } };
    const clearRowSelectionSpy = spyOn(auditTrailGrid, 'clearRowSelection');
    const refreshAuditTrailSpy = spyOn(component, 'refreshAuditTrail');

    fixture.detectChanges();
    component.onReplacementSuccess();

    expect(refreshAuditTrailSpy).toHaveBeenCalled();
    expect(clearRowSelectionSpy).toHaveBeenCalled();
  });

  it('should emit selectedItemId event with the selected line item id on onSelectItemId', () => {
    const eventMock = <any>{
      id: '123456',
    };

    const selectedItemId = spyOn(component.selectedItemId, 'emit');
    component.onSelectItemId(eventMock);

    fixture.detectChanges();

    expect(selectedItemId).toHaveBeenCalledWith(eventMock);
  });

  describe('onAnnotationLinkClicked', () => {
    [
      { isOpen: false, lineItem: <EstimateLineItem>{ id: '12384' }, isAnnotationDetailsPanelVisible: false },
      { isOpen: true, lineItem: <EstimateLineItem>{ id: '987634' }, isAnnotationDetailsPanelVisible: false },
    ].forEach((testCase) => {
      it('should emit onLinkAnnotationClicked event with the isOpen value', () => {
        const annotationLinkIconClickedSpy = spyOn(component.onLinkAnnotationClicked, 'emit');
        component.onAnnotationLinkClicked(testCase);

        fixture.detectChanges();

        expect(annotationLinkIconClickedSpy).toHaveBeenCalledOnceWith(testCase);
      });
    });
  });

  describe('onAnnotationLinkClicked', () => {
    it('should emit onLinkAnnotationClicked event with the linkSnackBarDetails', () => {
      const linkSnackBarDetailsMock = <any>{
        isOpen: true,
        lineItemId: "1235678",
        isAnnotationDetailsPanelVisible: false
      };

      const linkAnnotationClickSpy = spyOn(component.onLinkAnnotationClicked, 'emit');
      component.onAnnotationLinkClicked(linkSnackBarDetailsMock);

      fixture.detectChanges();

      expect(linkAnnotationClickSpy).toHaveBeenCalledWith(linkSnackBarDetailsMock);
    });
  });

  it('should call createTakeoffHubConnection with the selectedEstimateId and userId when isDeleteTakeoffSagaEnabled is true and is not a graphical takeoff', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const selectedEstimateId = 'estimate112';
    const userId = 'userId1';
    spyOnProperty(stateService, 'isDeleteTakeoffSagaEnabled$').and.returnValue(of(true));
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of(selectedEstimateId));
    spyOnProperty(stateService, 'userId$').and.returnValue(of(userId));

    const createTakeoffHubConnectionSpy = spyOn(stateService, 'createTakeoffHubConnection');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    component.hasGraphicalTakeoff = false;
    fixture.detectChanges();

    expect(createTakeoffHubConnectionSpy).toHaveBeenCalledWith(selectedEstimateId, userId);
    expect(createTakeoffHubConnectionSpy).toHaveBeenCalledTimes(1);
    expect(component.isDeleteTakeoffSagaEnabled).toEqual(true);
  });

  [
    { isDeleteTakeoffSagaEnabled: false, hasGraphicalTakeoff: false },
    { isDeleteTakeoffSagaEnabled: false, hasGraphicalTakeoff: true },
    { isDeleteTakeoffSagaEnabled: true, hasGraphicalTakeoff: false },
  ].forEach((testCase) => {
    it(`should not call createTakeoffHubConnection when isDeleteTakeoffSagaEnabled is ${testCase.isDeleteTakeoffSagaEnabled} or hasGraphicalTakeoff is ${testCase.hasGraphicalTakeoff}`, () => {
      const stateService: StateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'isDeleteTakeoffSagaEnabled$').and.returnValue(of(false));
      spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('estimate112'));
      spyOnProperty(stateService, 'userId$').and.returnValue(of('userId1'));
      const createTakeoffHubConnectionSpy = spyOn(stateService, 'createTakeoffHubConnection');

      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      component.hasGraphicalTakeoff = testCase.hasGraphicalTakeoff;
      fixture.detectChanges();

      expect(createTakeoffHubConnectionSpy).not.toHaveBeenCalled();
      expect(component.isDeleteTakeoffSagaEnabled).toEqual(false);
    });
  });

  describe('onDestroy', () => {
    it('should call disconnectTakeoffHub with the selectedEstimateId and userId when isDeleteTakeoffSagaEnabled is true and it is not a graphical takeoff', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const selectedEstimateId = 'estimate112';
      const userId = 'userId1';
      spyOnProperty(stateService, 'isDeleteTakeoffSagaEnabled$').and.returnValue(of(true));
      spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of(selectedEstimateId));
      spyOnProperty(stateService, 'userId$').and.returnValue(of(userId));
      const disconnectTakeoffHubSpy = spyOn(stateService, 'disconnectTakeoffHub');

      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      component.hasGraphicalTakeoff = false;
      fixture.detectChanges();

      component.ngOnDestroy();

      expect(disconnectTakeoffHubSpy).toHaveBeenCalledWith(selectedEstimateId, userId);
      expect(disconnectTakeoffHubSpy).toHaveBeenCalledTimes(1);
    });

    [
      { isDeleteTakeoffSagaEnabled: false, hasGraphicalTakeoff: false },
      { isDeleteTakeoffSagaEnabled: false, hasGraphicalTakeoff: true },
      { isDeleteTakeoffSagaEnabled: true, hasGraphicalTakeoff: false },
    ].forEach((testCase) => {
      it(`should not call disconnectTakeoffHub when isDeleteTakeoffSagaEnabled is ${testCase.isDeleteTakeoffSagaEnabled} or hasGraphicalTakeoff is ${testCase.hasGraphicalTakeoff}`, () => {
        const stateService: StateService = TestBed.inject(StateService);
        spyOnProperty(stateService, 'isDeleteTakeoffSagaEnabled$').and.returnValue(of(testCase.hasGraphicalTakeoff));
        spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('estimate112'));
        spyOnProperty(stateService, 'userId$').and.returnValue(of('userId1'));
        const disconnectTakeoffHubSpy = spyOn(stateService, 'disconnectTakeoffHub');

        const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
        const component = fixture.componentInstance;
        component.hasGraphicalTakeoff = testCase.hasGraphicalTakeoff;
        fixture.detectChanges();

        component.ngOnDestroy();

        expect(disconnectTakeoffHubSpy).not.toHaveBeenCalled();
      });
    });
  });
});
