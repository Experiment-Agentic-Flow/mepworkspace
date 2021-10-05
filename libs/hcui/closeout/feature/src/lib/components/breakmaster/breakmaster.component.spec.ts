import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { BreakmasterComponent } from './breakmaster.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { BreakdownType, BreakdownPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { BreakglobalComponent } from '../breakglobal/breakglobal.component';
import { BreaksystemComponent } from '../breaksystem/breaksystem.component';
import { BreakdrawingComponent } from '../breakdrawing/breakdrawing.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { of } from 'rxjs';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { CloseoutStateService } from '../../application-services/closeout-state.service';
import { BreakWorkBreakdownStructureComponent } from '../break-work-breakdown-structure/break-work-breakdown-structure.component';
import { By } from '@angular/platform-browser';
import { BreakpanelComponent } from '../breakpanel/breakpanel.component';
import { BreakremoveComponent } from '../breakremove/breakremove.component';

describe('BreakmasterComponent', () => {
  let component: BreakmasterComponent;
  let fixture: ComponentFixture<BreakmasterComponent>;
  let closeoutFacadeStub: CloseoutFacade;

  const dummyPayload: BreakdownPayloadModel = {
    id: '-1',
    estimateId: '-1',
    selectedBreakdown: BreakdownType.Drawing,
    globalFactors: [],
    systemBreakdowns: [],
    drawingBreakdowns: [],
    wbsBreakdowns: [],
    unfactoredLaborHours: 0,
    totalLaborFactor: 0,
    totalLaborHours: 0,
  };

  beforeEach(() => {
    closeoutFacadeStub = <any>{
      breakdown$: of(dummyPayload),
      updateGlobalFactors: function () {},
      updateSystemBreakdowns: function () {},
      updateDrawingBreakdowns: function () {},
      saveBreakdown: function () {},
      updateWbsBreakdowns() {},
    };

    const closeoutStateService: CloseoutStateService = <any>{
    };

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule],
      declarations: [
        BreakmasterComponent,
        MockComponent(BreakpanelComponent),
        MockComponent(BreakremoveComponent),
        MockComponent(BreaksystemComponent),
        MockComponent(BreakdrawingComponent),
        MockComponent(BreakglobalComponent),
        MockComponent(BreakWorkBreakdownStructureComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
        { provide: CloseoutStateService, useFactory: () => closeoutStateService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BreakmasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit()', () => {
    it('should not set breakdownPayloadModelCopy and show breakdowns booleans when breakdown is null on closeoutFacade.breakdown$ subscribe', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      closeoutFacade.breakdown$ = of(null);

      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.showDrawingBreakdown).toEqual(undefined);
      expect(component.showSystemBreakdown).toEqual(undefined);
      expect(component.showWbsBreakdown).toEqual(undefined);
      expect(component.breakdownPayloadModelCopy).toEqual(undefined);
    });

    it('closeoutFacade.breakdown$.subscribe should set booleans false if selectedBreakdown null ', () => {
      // Arrange
      component.showSystemBreakdown = true;
      component.showDrawingBreakdown = true;
      component.showWbsBreakdown = true;
      const mockNewBreakdown = { ...dummyPayload, selectedBreakdown: null };
      const closeoutFacadeStub = TestBed.inject(CloseoutFacade);

      // Act
      closeoutFacadeStub.breakdown$ = of(mockNewBreakdown);
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(component.showSystemBreakdown).toEqual(false);
      expect(component.showDrawingBreakdown).toEqual(false);
      expect(component.showWbsBreakdown).toEqual(false);
    });

    it('should set showWbsBreakdown to true when selectedBreakdown is Work Breakdown on closeoutFacade.breakdown$ subscribe', () => {
      const closeoutStateService: CloseoutStateService = TestBed.inject(CloseoutStateService);

      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      closeoutFacade.breakdown$ = of(<any>{
        selectedBreakdown: 2,
      });

      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.showWbsBreakdown).toEqual(true);
    });

    it('should set showWbsBreakdown2 to true when selectedBreakdown is WorkBreakdown2 on closeoutFacade.breakdown$ subscribe', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      closeoutFacade.breakdown$ = of(<any>{
        selectedBreakdown: 3,
      });

      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.showWbsBreakdown2).toEqual(true);
    });

    it('should set showWbsBreakdown3 to true when selectedBreakdown is WorkBreakdown3 on closeoutFacade.breakdown$ subscribe', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      closeoutFacade.breakdown$ = of(<any>{
        selectedBreakdown: 4,
      });

      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.showWbsBreakdown3).toEqual(true);
    });

    it('should set showWbsBreakdown4 to true when selectedBreakdown is WorkBreakdown4 on closeoutFacade.breakdown$ subscribe', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      closeoutFacade.breakdown$ = of(<any>{
        selectedBreakdown: 5,
      });

      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.showWbsBreakdown4).toEqual(true);
    });
  });

  it('should call closeoutFacade on changes', () => {
    spyOn(closeoutFacadeStub, 'updateGlobalFactors');
    component.onGlobalFactorsChanged({});
    expect(closeoutFacadeStub.updateGlobalFactors).toHaveBeenCalled();

    spyOn(closeoutFacadeStub, 'updateSystemBreakdowns');
    component.onSystemBreakdownsChanged({});
    expect(closeoutFacadeStub.updateSystemBreakdowns).toHaveBeenCalled();

    spyOn(closeoutFacadeStub, 'updateDrawingBreakdowns');
    component.onDrawingBreakdownsChanged({});
    expect(closeoutFacadeStub.updateDrawingBreakdowns).toHaveBeenCalled();
  });

  describe('onShowBreakdownType()', () => {
    it('should set correct booleans if existingSelectedBreakdown is Drawing', () => {
      // Arrange
      component.showSystemBreakdown = true;
      component.showDrawingBreakdown = false;
      component.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.Drawing;

      // Act
      component.onShowBreakdownType('Drawing');
      fixture.detectChanges();

      // Assert
      expect(component.showSystemBreakdown).toEqual(false);
      expect(component.showDrawingBreakdown).toEqual(true);
      expect(component.showWbsBreakdown).toEqual(false);
    });

    it('should set correct booleans if existingSelectedBreakdown is System', () => {
      // Arrange
      component.showSystemBreakdown = false;
      component.showDrawingBreakdown = true;
      component.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.System;

      // Act
      component.onShowBreakdownType('System');
      fixture.detectChanges();

      // Assert
      expect(component.showSystemBreakdown).toEqual(true);
      expect(component.showDrawingBreakdown).toEqual(false);
      expect(component.showWbsBreakdown).toEqual(false);
    });

    it('should set correct booleans if existingSelectedBreakdown is Work Breakdown', () => {
      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.showSystemBreakdown = true;
      component.showDrawingBreakdown = true;
      component.showWbsBreakdown = false;
      component.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.WorkBreakdown;

      component.onShowBreakdownType('Work Breakdown');

      expect(component.showSystemBreakdown).toEqual(false);
      expect(component.showDrawingBreakdown).toEqual(false);
      expect(component.showWbsBreakdown).toEqual(true);
    });

    it('should set correct booleans if existingSelectedBreakdown is WorkBreakdown2', () => {
      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.WorkBreakdown2;

      component.onShowBreakdownType('WorkBreakdown2');

      expect(component.showSystemBreakdown).toEqual(false);
      expect(component.showDrawingBreakdown).toEqual(false);
      expect(component.showWbsBreakdown).toEqual(false);
      expect(component.showWbsBreakdown2).toEqual(true);
      expect(component.showWbsBreakdown3).toEqual(false);
      expect(component.showWbsBreakdown4).toEqual(false);
    });

    it('should set correct booleans if existingSelectedBreakdown is WorkBreakdown3', () => {
      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.WorkBreakdown3;

      component.onShowBreakdownType('WorkBreakdown3');

      expect(component.showSystemBreakdown).toEqual(false);
      expect(component.showDrawingBreakdown).toEqual(false);
      expect(component.showWbsBreakdown).toEqual(false);
      expect(component.showWbsBreakdown2).toEqual(false);
      expect(component.showWbsBreakdown3).toEqual(true);
      expect(component.showWbsBreakdown4).toEqual(false);
    });

    it('should set correct booleans if existingSelectedBreakdown is WorkBreakdown4', () => {
      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.WorkBreakdown4;

      component.onShowBreakdownType('WorkBreakdown4');

      expect(component.showSystemBreakdown).toEqual(false);
      expect(component.showDrawingBreakdown).toEqual(false);
      expect(component.showWbsBreakdown).toEqual(false);
      expect(component.showWbsBreakdown2).toEqual(false);
      expect(component.showWbsBreakdown3).toEqual(false);
      expect(component.showWbsBreakdown4).toEqual(true);
    });
  });

  it('should show/hide correct breakdown types (System)', () => {
    spyOn(closeoutFacadeStub, 'saveBreakdown');

    //component.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.Drawing;
    component.breakdownPayloadModelCopy = {
      id: '-1',
      estimateId: '-1',
      selectedBreakdown: null,
      globalFactors: [],
      systemBreakdowns: [],
      drawingBreakdowns: [],
      wbsBreakdowns: [],
      unfactoredLaborHours: 0,
      totalLaborFactor: 0,
      totalLaborHours: 0,
    };

    component.onShowBreakdownType(BreakdownType.Drawing);
    expect(component.showSystemBreakdown).toBeFalsy();
    expect(component.showDrawingBreakdown).toBeTruthy();

    expect(closeoutFacadeStub.saveBreakdown).toHaveBeenCalled();

    component.onShowBreakdownType(BreakdownType.System);

    component.onSwitchBreakdownType(true);

    expect(component.showSystemBreakdown).toBeTruthy();
    expect(component.showDrawingBreakdown).toBeFalsy();
  });

  it('should toggle remove popup with function calls', () => {
    component.removeBreakdDownPopupVisible = false;

    component.onHideBreakdownType('doesnt matter');
    expect(component.removeBreakdDownPopupVisible).toBeTruthy();

    component.onCancelBreakdownRemove('doesnt matter');
    expect(component.removeBreakdDownPopupVisible).toBeFalsy();
  });

  it('should remove breakdown payload type', () => {
    spyOn(closeoutFacadeStub, 'saveBreakdown');

    component.breakdownPayloadModelCopy = {
      id: '-1',
      estimateId: '-1',
      selectedBreakdown: BreakdownType.Drawing,
      globalFactors: [],
      systemBreakdowns: [],
      drawingBreakdowns: [],
      wbsBreakdowns: [],
      unfactoredLaborHours: 0,
      totalLaborFactor: 0,
      totalLaborHours: 0,
    };

    component.removeBreakdDownPopupVisible = true;

    component.onRemoveBreakdownType();

    expect(closeoutFacadeStub.saveBreakdown).toHaveBeenCalled();
    expect(component.breakdownPayloadModelCopy.selectedBreakdown).toBeFalsy();
    expect(component.removeBreakdDownPopupVisible).toBeFalsy();
  });

  it('should translate modal title and button text on init for System', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    component.breakdownPayloadModelCopy.selectedBreakdown = '0' as BreakdownType;

    const spy = spyOn(translocoService, 'translate');

    component.ngOnInit();
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('should translate modal title and button text on init for Drawing', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    component.breakdownPayloadModelCopy.selectedBreakdown = '1' as BreakdownType;

    const spy = spyOn(translocoService, 'translate');

    component.ngOnInit();
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('should call updateWbsBreakdowns from closeoutFacade on onWbsBreakdownsChanged', () => {
    const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
    const spyOnUpdateWbsBreakdowns = spyOn(closeoutFacade, 'updateWbsBreakdowns');

    const fixture = TestBed.createComponent(BreakmasterComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onWbsBreakdownsChanged(<any>{});

    expect(spyOnUpdateWbsBreakdowns).toHaveBeenCalled();
  });

  describe('remove Work Breakdown', () => {
    it('should display the remove dialog for Work Breakdown', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      closeoutFacade.breakdown$ = of(<any>{
        selectedBreakdown: 2,
      });

      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;
      const spyOnHideBreakdownType = spyOn(component, 'onHideBreakdownType').and.callThrough();

      const title = 'Remove Work Breakdown?';

      const translation = TestBed.inject(TranslocoService);
      const translationSpy = spyOn(translation, 'translate');
      translationSpy.and.returnValue(title);

      fixture.detectChanges();

      const breakPanelComponent = fixture.debugElement.query(By.directive(BreakpanelComponent)).injector.get(BreakpanelComponent);
      breakPanelComponent.hideBreakdownType.emit('Work Breakdown');

      fixture.detectChanges();

      const removeDialogTitle = fixture.debugElement.query(By.css('.breakdown-popup-title')).nativeElement;
      const expectedTitle = ` ${title} `;

      expect(removeDialogTitle.textContent).toEqual(expectedTitle);
      expect(spyOnHideBreakdownType).toHaveBeenCalled();
      expect(component.removeBreakdDownPopupVisible).toEqual(true);
    });

    it('should not remove the Work Breakdown when cancelRemove event emits', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      const selectedBreakdown = 2;
      closeoutFacade.breakdown$ = of(<any>{
        selectedBreakdown: selectedBreakdown,
      });

      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;
      const spyOnCancelBreakdownRemove = spyOn(component, 'onCancelBreakdownRemove').and.callThrough();

      const breakPanelComponent = fixture.debugElement.query(By.directive(BreakpanelComponent)).injector.get(BreakpanelComponent);
      breakPanelComponent.hideBreakdownType.emit('Work Breakdown');
      fixture.detectChanges();

      const breakRemoveComponent = fixture.debugElement.query(By.directive(BreakremoveComponent)).injector.get(BreakremoveComponent);
      breakRemoveComponent.selectedBreakdownType = BreakdownType.WorkBreakdown;
      breakRemoveComponent.cancelRemove.emit();
      fixture.detectChanges();

      expect(spyOnCancelBreakdownRemove).toHaveBeenCalled();
      expect(component.removeBreakdDownPopupVisible).toEqual(false);
    });

    it('should remove the Work Breakdown when removeBreakdownType event emits', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      const selectedBreakdown = 2;
      closeoutFacade.breakdown$ = of(<any>{
        selectedBreakdown: selectedBreakdown,
      });
      const spyOnSaveBreakdown = spyOn(closeoutFacade, 'saveBreakdown');

      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;
      const spyOnRemoveBreakdownType = spyOn(component, 'onRemoveBreakdownType').and.callThrough();

      const breakPanelComponent = fixture.debugElement.query(By.directive(BreakpanelComponent)).injector.get(BreakpanelComponent);
      breakPanelComponent.hideBreakdownType.emit('Work Breakdown');
      fixture.detectChanges();

      const breakRemoveComponent = fixture.debugElement.query(By.directive(BreakremoveComponent)).injector.get(BreakremoveComponent);
      breakRemoveComponent.selectedBreakdownType = BreakdownType.WorkBreakdown;
      breakRemoveComponent.removeBreakdownType.emit();
      fixture.detectChanges();

      expect(spyOnSaveBreakdown).toHaveBeenCalledWith(<any>{ selectedBreakdown: null });
      expect(spyOnRemoveBreakdownType).toHaveBeenCalled();
      expect(component.removeBreakdDownPopupVisible).toEqual(false);
    });
  });

  describe('remove WorkBreakdown2', () => {
    it('should display the remove dialog for WorkBreakdown2', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      closeoutFacade.breakdown$ = of(<any>{
        selectedBreakdown: 3,
      });

      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;
      const spyOnHideBreakdownType = spyOn(component, 'onHideBreakdownType').and.callThrough();

      const title = 'Remove Work Breakdown?';

      const translation = TestBed.inject(TranslocoService);
      const translationSpy = spyOn(translation, 'translate');
      translationSpy.and.returnValue(title);

      fixture.detectChanges();

      const breakPanelComponent = fixture.debugElement.query(By.directive(BreakpanelComponent)).injector.get(BreakpanelComponent);
      breakPanelComponent.hideBreakdownType.emit('WorkBreakdown2');

      fixture.detectChanges();

      const removeDialogTitle = fixture.debugElement.query(By.css('.breakdown-popup-title')).nativeElement;
      const expectedTitle = ` ${title} `;

      expect(removeDialogTitle.textContent).toEqual(expectedTitle);
      expect(spyOnHideBreakdownType).toHaveBeenCalled();
      expect(component.removeBreakdDownPopupVisible).toEqual(true);
    });

    it('should not remove the WorkBreakdown2 when cancelRemove event emits', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      const selectedBreakdown = 3;
      closeoutFacade.breakdown$ = of(<any>{
        selectedBreakdown: selectedBreakdown,
      });

      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;
      const spyOnCancelBreakdownRemove = spyOn(component, 'onCancelBreakdownRemove').and.callThrough();

      const breakPanelComponent = fixture.debugElement.query(By.directive(BreakpanelComponent)).injector.get(BreakpanelComponent);
      breakPanelComponent.hideBreakdownType.emit('WorkBreakdown2');
      fixture.detectChanges();

      const breakRemoveComponent = fixture.debugElement.query(By.directive(BreakremoveComponent)).injector.get(BreakremoveComponent);
      breakRemoveComponent.selectedBreakdownType = BreakdownType.WorkBreakdown2;
      breakRemoveComponent.cancelRemove.emit();
      fixture.detectChanges();

      expect(spyOnCancelBreakdownRemove).toHaveBeenCalled();
      expect(component.removeBreakdDownPopupVisible).toEqual(false);
    });

    it('should remove the WorkBreakdown2 when removeBreakdownType event emits', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      const selectedBreakdown = 3;
      closeoutFacade.breakdown$ = of(<any>{
        selectedBreakdown: selectedBreakdown,
      });
      const spyOnSaveBreakdown = spyOn(closeoutFacade, 'saveBreakdown');

      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;
      const spyOnRemoveBreakdownType = spyOn(component, 'onRemoveBreakdownType').and.callThrough();

      const breakPanelComponent = fixture.debugElement.query(By.directive(BreakpanelComponent)).injector.get(BreakpanelComponent);
      breakPanelComponent.hideBreakdownType.emit('WorkBreakdown2');
      fixture.detectChanges();

      const breakRemoveComponent = fixture.debugElement.query(By.directive(BreakremoveComponent)).injector.get(BreakremoveComponent);
      breakRemoveComponent.selectedBreakdownType = BreakdownType.WorkBreakdown2;
      breakRemoveComponent.removeBreakdownType.emit();
      fixture.detectChanges();

      expect(spyOnSaveBreakdown).toHaveBeenCalledWith(<any>{ selectedBreakdown: null });
      expect(spyOnRemoveBreakdownType).toHaveBeenCalled();
      expect(component.removeBreakdDownPopupVisible).toEqual(false);
    });
  });

  describe('remove WorkBreakdown3', () => {
    it('should display the remove dialog for WorkBreakdown3', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      closeoutFacade.breakdown$ = of(<any>{
        selectedBreakdown: 4,
      });

      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;
      const spyOnHideBreakdownType = spyOn(component, 'onHideBreakdownType').and.callThrough();

      const title = 'Remove Work Breakdown?';

      const translation = TestBed.inject(TranslocoService);
      const translationSpy = spyOn(translation, 'translate');
      translationSpy.and.returnValue(title);

      fixture.detectChanges();

      const breakPanelComponent = fixture.debugElement.query(By.directive(BreakpanelComponent)).injector.get(BreakpanelComponent);
      breakPanelComponent.hideBreakdownType.emit('WorkBreakdown3');

      fixture.detectChanges();

      const removeDialogTitle = fixture.debugElement.query(By.css('.breakdown-popup-title')).nativeElement;
      const expectedTitle = ` ${title} `;

      expect(removeDialogTitle.textContent).toEqual(expectedTitle);
      expect(spyOnHideBreakdownType).toHaveBeenCalled();
      expect(component.removeBreakdDownPopupVisible).toEqual(true);
    });

    it('should not remove the WorkBreakdown3 when cancelRemove event emits', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      const selectedBreakdown = 4;
      closeoutFacade.breakdown$ = of(<any>{
        selectedBreakdown: selectedBreakdown,
      });

      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;
      const spyOnCancelBreakdownRemove = spyOn(component, 'onCancelBreakdownRemove').and.callThrough();

      const breakPanelComponent = fixture.debugElement.query(By.directive(BreakpanelComponent)).injector.get(BreakpanelComponent);
      breakPanelComponent.hideBreakdownType.emit('WorkBreakdown3');
      fixture.detectChanges();

      const breakRemoveComponent = fixture.debugElement.query(By.directive(BreakremoveComponent)).injector.get(BreakremoveComponent);
      breakRemoveComponent.selectedBreakdownType = BreakdownType.WorkBreakdown3;
      breakRemoveComponent.cancelRemove.emit();
      fixture.detectChanges();

      expect(spyOnCancelBreakdownRemove).toHaveBeenCalled();
      expect(component.removeBreakdDownPopupVisible).toEqual(false);
    });

    it('should remove the WorkBreakdown3 when removeBreakdownType event emits', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      const selectedBreakdown = 4;
      closeoutFacade.breakdown$ = of(<any>{
        selectedBreakdown: selectedBreakdown,
      });
      const spyOnSaveBreakdown = spyOn(closeoutFacade, 'saveBreakdown');

      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;
      const spyOnRemoveBreakdownType = spyOn(component, 'onRemoveBreakdownType').and.callThrough();

      const breakPanelComponent = fixture.debugElement.query(By.directive(BreakpanelComponent)).injector.get(BreakpanelComponent);
      breakPanelComponent.hideBreakdownType.emit('WorkBreakdown3');
      fixture.detectChanges();

      const breakRemoveComponent = fixture.debugElement.query(By.directive(BreakremoveComponent)).injector.get(BreakremoveComponent);
      breakRemoveComponent.selectedBreakdownType = BreakdownType.WorkBreakdown3;
      breakRemoveComponent.removeBreakdownType.emit();
      fixture.detectChanges();

      expect(spyOnSaveBreakdown).toHaveBeenCalledWith(<any>{ selectedBreakdown: null });
      expect(spyOnRemoveBreakdownType).toHaveBeenCalled();
      expect(component.removeBreakdDownPopupVisible).toEqual(false);
    });
  });

  describe('remove WorkBreakdown4', () => {
    it('should display the remove dialog for WorkBreakdown4', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      closeoutFacade.breakdown$ = of(<any>{
        selectedBreakdown: 5,
      });

      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;
      const spyOnHideBreakdownType = spyOn(component, 'onHideBreakdownType').and.callThrough();

      const title = 'Remove Work Breakdown?';

      const translation = TestBed.inject(TranslocoService);
      const translationSpy = spyOn(translation, 'translate');
      translationSpy.and.returnValue(title);

      fixture.detectChanges();

      const breakPanelComponent = fixture.debugElement.query(By.directive(BreakpanelComponent)).injector.get(BreakpanelComponent);
      breakPanelComponent.hideBreakdownType.emit('WorkBreakdown4');

      fixture.detectChanges();

      const removeDialogTitle = fixture.debugElement.query(By.css('.breakdown-popup-title')).nativeElement;
      const expectedTitle = ` ${title} `;

      expect(removeDialogTitle.textContent).toEqual(expectedTitle);
      expect(spyOnHideBreakdownType).toHaveBeenCalled();
      expect(component.removeBreakdDownPopupVisible).toEqual(true);
    });

    it('should not remove the WorkBreakdown4 when cancelRemove event emits', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      const selectedBreakdown = 5;
      closeoutFacade.breakdown$ = of(<any>{
        selectedBreakdown: selectedBreakdown,
      });

      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;
      const spyOnCancelBreakdownRemove = spyOn(component, 'onCancelBreakdownRemove').and.callThrough();

      const breakPanelComponent = fixture.debugElement.query(By.directive(BreakpanelComponent)).injector.get(BreakpanelComponent);
      breakPanelComponent.hideBreakdownType.emit('WorkBreakdown4');
      fixture.detectChanges();

      const breakRemoveComponent = fixture.debugElement.query(By.directive(BreakremoveComponent)).injector.get(BreakremoveComponent);
      breakRemoveComponent.selectedBreakdownType = BreakdownType.WorkBreakdown4;
      breakRemoveComponent.cancelRemove.emit();
      fixture.detectChanges();

      expect(spyOnCancelBreakdownRemove).toHaveBeenCalled();
      expect(component.removeBreakdDownPopupVisible).toEqual(false);
    });

    it('should remove the WorkBreakdown4 when removeBreakdownType event emits', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      const selectedBreakdown = 5;
      closeoutFacade.breakdown$ = of(<any>{
        selectedBreakdown: selectedBreakdown,
      });
      const spyOnSaveBreakdown = spyOn(closeoutFacade, 'saveBreakdown');

      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;
      const spyOnRemoveBreakdownType = spyOn(component, 'onRemoveBreakdownType').and.callThrough();

      const breakPanelComponent = fixture.debugElement.query(By.directive(BreakpanelComponent)).injector.get(BreakpanelComponent);
      breakPanelComponent.hideBreakdownType.emit('WorkBreakdown4');
      fixture.detectChanges();

      const breakRemoveComponent = fixture.debugElement.query(By.directive(BreakremoveComponent)).injector.get(BreakremoveComponent);
      breakRemoveComponent.selectedBreakdownType = BreakdownType.WorkBreakdown4;
      breakRemoveComponent.removeBreakdownType.emit();
      fixture.detectChanges();

      expect(spyOnSaveBreakdown).toHaveBeenCalledWith(<any>{ selectedBreakdown: null });
      expect(spyOnRemoveBreakdownType).toHaveBeenCalled();
      expect(component.removeBreakdDownPopupVisible).toEqual(false);
    });
  });
});
