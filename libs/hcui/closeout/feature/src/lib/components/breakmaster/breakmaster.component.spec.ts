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
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { By } from '@angular/platform-browser';

describe('BreakmasterComponent', () => {
  @Component({
    selector: 'mep-breakpanel',
  })
  class BreakpanelComponentStub {
    @Output() hideBreakdownType: EventEmitter<string> = new EventEmitter();
  }

  @Component({
    selector: 'mep-breakremove',
  })
  class BreakremoveComponentStub {
    @Input() selectedBreakdownType: BreakdownType;
    @Output() cancelRemove: EventEmitter<any> = new EventEmitter();
    @Output() removeBreakdownType: EventEmitter<boolean> = new EventEmitter();
  }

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
      get featureWbs$() {
        return of(false);
      },
    };

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule],
      declarations: [
        BreakmasterComponent,
        BreakpanelComponentStub,
        BreakremoveComponentStub,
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

    it('should set showWbsBreakdown to true when selectedBreakdown is Work Breakdown and featureWbs is true on closeoutFacade.breakdown$ subscribe', () => {
      const closeoutStateService: CloseoutStateService = TestBed.inject(CloseoutStateService);
      spyOnProperty(closeoutStateService, 'featureWbs$').and.returnValue(of(true));

      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      closeoutFacade.breakdown$ = of(<any>{
        selectedBreakdown: 2,
      });

      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.showWbsBreakdown).toEqual(true);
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
      const closeoutStateService: CloseoutStateService = TestBed.inject(CloseoutStateService);
      spyOnProperty(closeoutStateService, 'featureWbs$').and.returnValue(of(false));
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
      const closeoutStateService: CloseoutStateService = TestBed.inject(CloseoutStateService);
      spyOnProperty(closeoutStateService, 'featureWbs$').and.returnValue(of(false));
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
      const closeoutStateService: CloseoutStateService = TestBed.inject(CloseoutStateService);
      spyOnProperty(closeoutStateService, 'featureWbs$').and.returnValue(of(true));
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
      const closeoutStateService: CloseoutStateService = TestBed.inject(CloseoutStateService);
      spyOnProperty(closeoutStateService, 'featureWbs$').and.returnValue(of(true));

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

      const breakPanelComponent = fixture.debugElement.query(By.directive(BreakpanelComponentStub)).componentInstance;
      breakPanelComponent.hideBreakdownType.emit('Work Breakdown');

      fixture.detectChanges();

      const removeDialogTitle = fixture.debugElement.query(By.css('.breakdown-popup-title')).nativeElement;
      const expectedTitle = ` ${title} `;

      expect(removeDialogTitle.textContent).toEqual(expectedTitle);
      expect(spyOnHideBreakdownType).toHaveBeenCalled();
      expect(component.removeBreakdDownPopupVisible).toEqual(true);
    });

    it('should not remove the Work Breakdown when cancelRemove event emits', () => {
      const closeoutStateService: CloseoutStateService = TestBed.inject(CloseoutStateService);
      spyOnProperty(closeoutStateService, 'featureWbs$').and.returnValue(of(true));

      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      const selectedBreakdown = 2;
      closeoutFacade.breakdown$ = of(<any>{
        selectedBreakdown: selectedBreakdown,
      });

      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;
      const spyOnCancelBreakdownRemove = spyOn(component, 'onCancelBreakdownRemove').and.callThrough();

      const breakPanelComponent = fixture.debugElement.query(By.directive(BreakpanelComponentStub)).componentInstance;
      breakPanelComponent.hideBreakdownType.emit('Work Breakdown');
      fixture.detectChanges();

      const breakRemoveComponent = fixture.debugElement.query(By.directive(BreakremoveComponentStub)).componentInstance;
      breakRemoveComponent.selectedBreakdownType = selectedBreakdown;
      breakRemoveComponent.cancelRemove.emit();
      fixture.detectChanges();

      expect(spyOnCancelBreakdownRemove).toHaveBeenCalled();
      expect(component.removeBreakdDownPopupVisible).toEqual(false);
    });

    it('should remove the Work Breakdown when removeBreakdownType event emits', () => {
      const closeoutStateService: CloseoutStateService = TestBed.inject(CloseoutStateService);
      spyOnProperty(closeoutStateService, 'featureWbs$').and.returnValue(of(true));

      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      const selectedBreakdown = 2;
      closeoutFacade.breakdown$ = of(<any>{
        selectedBreakdown: selectedBreakdown,
      });
      const spyOnSaveBreakdown = spyOn(closeoutFacade, 'saveBreakdown');

      const fixture = TestBed.createComponent(BreakmasterComponent);
      const component = fixture.componentInstance;
      const spyOnRemoveBreakdownType = spyOn(component, 'onRemoveBreakdownType').and.callThrough();

      const breakPanelComponent = fixture.debugElement.query(By.directive(BreakpanelComponentStub)).componentInstance;
      breakPanelComponent.hideBreakdownType.emit('Work Breakdown');
      fixture.detectChanges();

      const breakRemoveComponent = fixture.debugElement.query(By.directive(BreakremoveComponentStub)).componentInstance;
      breakRemoveComponent.selectedBreakdownType = selectedBreakdown;
      breakRemoveComponent.removeBreakdownType.emit();
      fixture.detectChanges();

      expect(spyOnSaveBreakdown).toHaveBeenCalledWith(<any>{ selectedBreakdown: null });
      expect(spyOnRemoveBreakdownType).toHaveBeenCalled();
      expect(component.removeBreakdDownPopupVisible).toEqual(false);
    });
  });
});
