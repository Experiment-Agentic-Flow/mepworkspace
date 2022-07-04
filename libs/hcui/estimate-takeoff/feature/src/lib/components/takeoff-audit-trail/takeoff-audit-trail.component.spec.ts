import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { MockComponent } from 'ng-mocks';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { EstimateLineItemService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TakeoffAuditTrailComponent } from './takeoff-audit-trail.component';
import { TakeoffAuditTrailGridComponent } from '../takeoff-audit-trail-grid/takeoff-audit-trail-grid.component';
import { By } from '@angular/platform-browser';
import { TakeoffDuplicateItemComponent } from '../takeoff-duplicate-item/takeoff-duplicate-item.component';
import { TakeoffAuditTrailAttachmentsComponent } from '@hcworkspace/hcui/takeoff/ui';
import { TakeoffReplaceItemComponent } from '../takeoff-audit-trail-item-replace/takeoff-audit-trail-item-replace.component';
import { TakeoffDuplicateAssemblyItemComponent } from '../takeoff-duplicate-assembly-item/takeoff-duplicate-assembly-item.component';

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
    get accessToken$() {
      return of('testToken');
    },
    toggleAttachmentsSlider() {},
    get currencySymbol$() {
      return of('US');
    },
    get estimateWbsTrees$() {
      return of(<any>[]);
    },
    get isLengthCountAssembliesEnabled$() {
      return of();
    },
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

  describe('isLengthCountAssembliesEnabled$', () => {
    it('should set isLengthCountAssembliesEnabled to true when LengthCountAssemblies feature enabled', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'isLengthCountAssembliesEnabled$').and.returnValue(of(true));
  
      component.ngOnInit();
  
      expect(component.isLengthCountAssembliesEnabled).toBeTruthy();
    });
  
    it('should set isLengthCountAssembliesEnabled to false when LengthCountAssemblies feature is not enabled', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      const component = fixture.componentInstance;
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'isLengthCountAssembliesEnabled$').and.returnValue(of(false));
  
      component.ngOnInit();
  
      expect(component.isLengthCountAssembliesEnabled).toBeFalsy();
    });
  });

  it('should call getDataSourceConfiguration on ngOnInit() with specified filterOptions', () => {
    const stateService: StateService = TestBed.inject(StateService);

    const estimateId = '12231-544324';
    const accessToken = '0000545452';
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of(estimateId));
    spyOnProperty(stateService, 'accessToken$').and.returnValue(of(accessToken));

    const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const getDataSourceConfigurationSpy = spyOn(estimateLineItemService, 'getDataSourceConfiguration');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    fixture.detectChanges();

    expect(getDataSourceConfigurationSpy).toHaveBeenCalledTimes(1);

    const expectedRequestOptions = {
      authorizationToken: accessToken,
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
    it('should set the top position and height of takeoff audit trail attachments slider panel when the new application navigation is enabled', () => {
      const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      fixture.detectChanges();

      const takeoffAuditTrailAttachmentsComponent = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailAttachmentsComponent))
        .injector.get(TakeoffAuditTrailAttachmentsComponent);

      expect(takeoffAuditTrailAttachmentsComponent.panelHeight).toEqual('calc(100% - 39px)');
      expect(takeoffAuditTrailAttachmentsComponent.panelTopPosition).toEqual('39px');
    });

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
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'isLengthCountAssembliesEnabled$').and.returnValue(of(true));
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

    [
      { isLengthCountAssembliesEnabled: true, isAssembly: false },
      { isLengthCountAssembliesEnabled: false, isAssembly: false },
    ].forEach((testCase) => {
      it('should open the duplicate takeoff item panel if it is not an assembly', () => {
        const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
        const stateService = TestBed.inject(StateService);
        spyOnProperty(stateService, 'isLengthCountAssembliesEnabled$').and.returnValue(
          of(testCase.isLengthCountAssembliesEnabled)
        );
        const auditTrailGrid = fixture.debugElement
          .query(By.directive(TakeoffAuditTrailGridComponent))
          .injector.get(TakeoffAuditTrailGridComponent);

        // Act
        auditTrailGrid.duplicateSelectedRowClicked.emit(<any>{ id: 'item-id', isAssembly: testCase.isAssembly });
        fixture.detectChanges();

        const duplicatePanel = fixture.debugElement
          .query(By.directive(TakeoffDuplicateItemComponent))
          .injector.get(TakeoffDuplicateItemComponent);

        expect(duplicatePanel.isOpen).toBeTruthy();
      });
    });

    it('should set the item for duplication on the duplicate takeoff item panel', () => {
      const auditTrailGrid = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailGridComponent))
        .injector.get(TakeoffAuditTrailGridComponent);

      // Act
      auditTrailGrid.duplicateSelectedRowClicked.emit(<any>{ description: 'item-description' });
      fixture.detectChanges();

      const duplicatePanel = fixture.debugElement
        .query(By.directive(TakeoffDuplicateItemComponent))
        .injector.get(TakeoffDuplicateItemComponent);

      expect(duplicatePanel.duplicateItem).toEqual(<any>{ description: 'item-description' });
    });

    it('should clear the item for duplication when the duplication panel closes', () => {
      const auditTrailGrid = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailGridComponent))
        .injector.get(TakeoffAuditTrailGridComponent);

      // Act
      auditTrailGrid.duplicateSelectedRowClicked.emit(<any>{ description: 'item-description' });
      fixture.detectChanges();

      const duplicatePanel = fixture.debugElement
        .query(By.directive(TakeoffDuplicateItemComponent))
        .injector.get(TakeoffDuplicateItemComponent);

      duplicatePanel.isOpenChange.emit(false);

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
});
