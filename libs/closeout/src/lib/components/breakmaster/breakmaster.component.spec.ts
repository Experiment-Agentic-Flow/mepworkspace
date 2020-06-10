import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { BreakmasterComponent } from './breakmaster.component';
import { BreakpanelComponent } from '../breakpanel/breakpanel.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { BreakdownType, BreakdownPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { BreakglobalComponent } from '../breakglobal/breakglobal.component';
import { BreakremoveComponent } from '../breakremove/breakremove.component';
import { BreaksystemComponent } from '../breaksystem/breaksystem.component';
import { BreakdrawingComponent } from '../breakdrawing/breakdrawing.component';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { of, BehaviorSubject } from 'rxjs';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
describe('BreakmasterComponent', () => {
  let component: BreakmasterComponent;
  let fixture: ComponentFixture<BreakmasterComponent>;
  let closeoutFacadeStub: CloseoutFacade;

  let dummyPayload: BreakdownPayloadModel = {
    id: "-1",
    estimateId: "-1",
    selectedBreakdown: BreakdownType.Drawing,
    globalFactors: [],
    systemBreakdowns: [],
    drawingBreakdowns: [],
    unfactoredLaborHours: 0,
    totalLaborFactor: 0,
    totalLaborHours: 0
  }

  closeoutFacadeStub = <any> {
    breakdown$: of(dummyPayload),
    updateGlobalFactors: function() {},
    updateSystemBreakdowns: function() {},
    updateDrawingBreakdowns: function() {},
    saveBreakdown: function() {}
  };

  const translocoServiceStub: TranslocoService = <any>{
    translate() {},
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false
    }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ DevextremeTestDoublesModule, TranslocoTestingModule ],
      declarations: [ BreakmasterComponent,
                    MockComponent(BreakpanelComponent),
                    MockComponent(BreaksystemComponent),
                    MockComponent(BreakdrawingComponent),
                    MockComponent(BreakglobalComponent),
                    MockComponent(BreakremoveComponent)],
                    providers: [
                      { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
                      { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
                      { provide: TranslocoService, useFactory: () => translocoServiceStub }
                    ],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BreakmasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit()', ()=>{
    it('closeoutFacade.breakdown$.subscribe should set a value on breakdownPayloadModelCopy', ()=>{
      // Values already set during component onInit
      let expected = "-1";
      expect(component.breakdownPayloadModelCopy.id).toEqual(expected);
      expect(component.breakdownPayloadModelCopy.estimateId).toEqual(expected);
    });
  
    it('closeoutFacade.breakdown$.subscribe should set booleans false if selectedBreakdown null ', ()=>{
      // Arrange
      component.showSystemBreakdown = true;
      component.showDrawingBreakdown = true;
      let mockNewBreakdown = {...dummyPayload, selectedBreakdown: null};
      const closeoutFacadeStub = TestBed.get(CloseoutFacade);
  
      // Act
      closeoutFacadeStub.breakdown$ = of(mockNewBreakdown);
      component.ngOnInit();
      fixture.detectChanges();
  
      // Assert
      expect(component.showSystemBreakdown).toEqual(false);
      expect(component.showDrawingBreakdown).toEqual(false);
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

  describe('onShowBreakdownType()', ()=>{
    it('should set correct booleans if existingSelectedBreakdown is Drawing ', ()=>{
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
    });

    it('should set correct booleans if existingSelectedBreakdown is System ', ()=>{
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
    });

  })

  it('should show/hide correct breakdown types (System)', () => {
    spyOn(closeoutFacadeStub, 'saveBreakdown');

    //component.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.Drawing;
    component.breakdownPayloadModelCopy = {
      id: "-1",
      estimateId: "-1",
      selectedBreakdown: null,
      globalFactors: [],
      systemBreakdowns: [],
      drawingBreakdowns: [],
      unfactoredLaborHours: 0,
      totalLaborFactor: 0,
      totalLaborHours: 0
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
      id: "-1",
      estimateId: "-1",
      selectedBreakdown: BreakdownType.Drawing,
      globalFactors: [],
      systemBreakdowns: [],
      drawingBreakdowns: [],
      unfactoredLaborHours: 0,
      totalLaborFactor: 0,
      totalLaborHours: 0
    };

    component.removeBreakdDownPopupVisible = true;

    component.onRemoveBreakdownType(true);

    expect(closeoutFacadeStub.saveBreakdown).toHaveBeenCalled();
    expect(component.breakdownPayloadModelCopy.selectedBreakdown).toBeFalsy();
    expect(component.removeBreakdDownPopupVisible).toBeFalsy();
  });

  it('should translate modal title and button text on init for System', () => {
    const translocoService: TranslocoService = TestBed.get(TranslocoService);
    component.breakdownPayloadModelCopy.selectedBreakdown = '0' as BreakdownType;

    const spy = spyOn(translocoService, 'translate');

    component.ngOnInit();
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('should translate modal title and button text on init for Drawing', () => {
    const translocoService: TranslocoService = TestBed.get(TranslocoService);
    component.breakdownPayloadModelCopy.selectedBreakdown = '1' as BreakdownType;

    const spy = spyOn(translocoService, 'translate');

    component.ngOnInit();
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(1);
  });

});
