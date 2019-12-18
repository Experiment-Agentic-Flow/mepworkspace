import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { BreakmasterComponent } from './breakmaster.component';
import { BreakpanelComponent } from '../breakpanel/breakpanel.component';
import { CloseoutFacade, BreakdownType } from '@hcworkspace/persist';
import { BreakglobalComponent } from '../breakglobal/breakglobal.component';
import { BreakremoveComponent } from '../breakremove/breakremove.component';
import { BreakswitchComponent } from '../breakswitch/breakswitch.component';
import { BreaksystemComponent } from '../breaksystem/breaksystem.component';
import { BreakdrawingComponent } from '../breakdrawing/breakdrawing.component';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { of } from 'rxjs';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
describe('BreakmasterComponent', () => {
  let component: BreakmasterComponent;
  let fixture: ComponentFixture<BreakmasterComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  closeoutFacadeStub = <any> {
    breakdown$: of({
      id: "-1",
      estimateId: "-1",
      selectedBreakdown: BreakdownType.Drawing,
      globalFactors: [],
      systemBreakdowns: [],
      drawingBreakdowns: [],
      unfactoredLaborHours: 0,
      totalLaborFactor: 0,
      totalLaborHours: 0
    }),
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
                    MockComponent(BreakremoveComponent),
                    MockComponent(BreakswitchComponent)],
                    providers: [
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

    expect(component.switchBreakdDownPopupVisible).toBeFalsy();
    expect(closeoutFacadeStub.saveBreakdown).toHaveBeenCalled();


    component.onShowBreakdownType(BreakdownType.System);

    component.onSwitchBreakdownType(true);

    expect(component.showSystemBreakdown).toBeTruthy();
    expect(component.showDrawingBreakdown).toBeFalsy();

    expect(component.switchBreakdDownPopupVisible).toBeFalsy();
  });

  it('should toggle remove popup with function calls', () => {
    component.removeBreakdDownPopupVisible = false;

    component.onHideBreakdownType('doesnt matter');
    expect(component.removeBreakdDownPopupVisible).toBeTruthy();

    component.onCancelBreakdownRemove('doesnt matter');
    expect(component.removeBreakdDownPopupVisible).toBeFalsy();
  });

  it('should hide switch popup on cancel', () => {
    component.switchBreakdDownPopupVisible = true;

    component.onCancelBreakdownSwitch('doesnt matter');
    expect(component.switchBreakdDownPopupVisible).toBeFalsy();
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

    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('should translate modal title and button text on init for Drawing', () => {
    const translocoService: TranslocoService = TestBed.get(TranslocoService);
    component.breakdownPayloadModelCopy.selectedBreakdown = '1' as BreakdownType;

    const spy = spyOn(translocoService, 'translate');

    component.ngOnInit();
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('should translate modal title and button text on change breakdown for Drawing', () => {
    const translocoService: TranslocoService = TestBed.get(TranslocoService);
    component.switchBreakdownType = BreakdownType.Drawing;

    const spy = spyOn(translocoService, 'translate');

    component.onSwitchBreakdownType(true);

    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('should translate modal title and button text on change breakdown for System', () => {
    const translocoService: TranslocoService = TestBed.get(TranslocoService);
    component.switchBreakdownType = BreakdownType.System;

    const spy = spyOn(translocoService, 'translate');

    component.onSwitchBreakdownType(true);

    expect(spy).toHaveBeenCalledTimes(2);
  });
});
