import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DetachedTicksheetComponent } from './detached-ticksheet.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DrawingsConfig, DrawingsFacade } from '@hcworkspace/drawings';
import { PersistConfigService, EstimatesFacade, TakeoffFacade, PicklistsFacade, TicksheetService } from '@hcworkspace/persist';
import { DomSanitizer } from '@angular/platform-browser';
import { of } from 'rxjs';
import { DataPersistence } from '@nrwl/nx';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Component, Input, Directive } from '@angular/core';
import { Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent } from 'ng-mocks';
import * as helper from '@angular/common';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Currency } from '@hcworkspace/utils-common';
import { StateService } from '@hcworkspace/takeoff';
import { TakeoffTicksheetComponent } from '../../components/takeoff-ticksheet/takeoff-ticksheet.component';
import { CanvasCommand, TOOL_TYPE, COMMAND, TOOL_CATEGORY, KEY_BINDING_ACTION, TakeoffDataModel } from '@hcworkspace/data-models/estimate-models';
import { ToolsService } from '@hcworkspace/canvas';

@Component({ selector: 'mep-drawing-select', template: '' })
class MepDrawingSelectTestDoubleComponent { }

@Component({ selector: 'mep-ticksheet-totals', template: '' })
class MepTicksheetTotalsTestDoubleComponent {
  @Input() align;
  @Input() currencySymbol$;
  @Input() fullScreenTicksheet;
}

@Component({ template: '' })
class FakeComponent { }

@Directive({ selector: '[mepBusy]' })
class BusyStubDirective {
  @Input() mepBusy;
  @Input() mepBusySize;
  @Input() mepBusyPosition;
}

class SanitizerStub {

}

class ToolsStub {
  buildSimpleCommand() { };
  buildAddTakeoffCommand() { };
  getTools (licenseType, detached) {
    let tools: Array<CanvasCommand> = [
      // View Tools
      {
        // Select Mode (default)
        id: '0',
        type: TOOL_TYPE.mode,
        command: COMMAND.changeMode,
        category: TOOL_CATEGORY.views,
        name: 'Select',
        tool: { name: 'select' },
        cssIcon: 'fa fa-mouse-pointer',
        svgIcon: null,
        enabled: true,
        default: true,
        active: true,
        allowAnnotations: true,
        hotkey: KEY_BINDING_ACTION.select,
        order: 0
      },
      {
        // Pan Mode
        id: '2',
        type: TOOL_TYPE.mode,
        command: COMMAND.changeMode,
        category: TOOL_CATEGORY.modes,
        name: 'Pan',
        tool: { name: 'pan' },
        cssIcon: 'fas fa-arrows-alt',
        svgIcon: null,
        enabled: true,
        default: false,
        active: false,
        allowAnnotations: false,
        hotkey: KEY_BINDING_ACTION.pan,
        order: 2
      }]
      return tools;
    }
}

describe('DetachedTicksheetComponent', () => {
  let component: DetachedTicksheetComponent;
  let fixture: ComponentFixture<DetachedTicksheetComponent>;
  let takeoffFacadeStub: TakeoffFacade;
  let drawingFacadeStub: DrawingsFacade;
  let estimatesFacadeStub: EstimatesFacade;
  let ticksheetStub: TicksheetService;
  let picklistsStub: PicklistsFacade;
  let takeoffStateServiceStub: StateService;

  estimatesFacadeStub = <any>{
    selectedEstimates$: of(['123']),
    selectedPhysicalDrawing$: of(),

    get currency$() {
      return of(null);
    }
  }
  takeoffFacadeStub = <any>{
    loaded$: of([]),
    allTakeoff$: of([]),
    canvasMetrics$: of([]),
    auditTrail$: of([]),
    loadAll(id: any) { },
    deleteAllTakeoffByIds(id: any, ids: any) { },
    saveTakeoff(id: any, model: TakeoffDataModel) { },
    drawingSelected() { },
    unloadTakeoff() { },
  }

  drawingFacadeStub = <any>{
    loaded$: of([]),
    loadAll() { },
    allDrawingScales$: of([]),
    selectedDrawing$: of(),
    selectedScale$: of({}),
    suggestedScale$: of({}),
    isDigitalDrawing$: of({}),
    loadAllScales() { },
    editDrawingScale(drawingId: string, newScale: any, oldScale: any) { }
  }

  ticksheetStub = <any>{
    showTakeoffInstructions$() { },
    showScaleInstructions$(show: boolean) { return of({}) }
  }

  picklistsStub = <any> {
    isCreatingJobItem$: of(),
    isGettingPricing$: of()
  };

  takeoffStateServiceStub = <any>{
    isUkLicense$: of(false)
  };

  beforeEach(async(() => {
    const routes: Routes = [
      { path: 'summary', component: FakeComponent }
    ];

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        DevextremeTestDoublesModule,
        RouterTestingModule.withRoutes(routes),
        TranslocoTestingModule
      ],
      declarations: [DetachedTicksheetComponent, MepDrawingSelectTestDoubleComponent,
        MepTicksheetTotalsTestDoubleComponent,
        MockComponent(TakeoffTicksheetComponent),
        FakeComponent, BusyStubDirective],
      providers: [
        DataPersistence,
        { provide: PersistConfigService, useValue: {} },
        { provide: TakeoffFacade, useFactory: () => takeoffFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: DomSanitizer, useClass: SanitizerStub },
        { provide: ToolsService, useClass: ToolsStub },
        { provide: DrawingsConfig, useValue: {} },
        { provide: TicksheetService, useFactory: () => ticksheetStub },
        { provide: PicklistsFacade, useFactory: () => picklistsStub },
        { provide: StateService, useValue: takeoffStateServiceStub }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DetachedTicksheetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should include the current drawing name as part of the secondary payload when saving the takeoff', () => {

    const facade: TakeoffFacade = TestBed.get(TakeoffFacade);
    const saveSpy = spyOn(facade, 'saveTakeoff');
    component.activeDrawing = { id: 'id', name: 'drawing-a' };

    component.onTicksheetDataEvent({takeoff: {id:'takeoffid'}});
    expect(saveSpy.calls.argsFor(0)[0].secondaryPayload.drawingName).toEqual('drawing-a');
  });

  xdescribe('Ngoninit streamDrawingSelected', () => {

    it('should call takeoffFacade.loadAll with the selected Digital drawing id if one exists ', () => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      const loadAllSpy = spyOn(takeoffFacade, 'loadAll');

      const drawingFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingFacade.selectedDrawing$ = of(<any>{id: 'digital-drawing'});

      const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
      estimatesFacade.selectedPhysicalDrawing$ = of(<any>{id: 'physical-drawing'});

      component.ngOnInit();

      expect(loadAllSpy).toHaveBeenCalledWith('digital-drawing');
    });

    it('should call takeoffFacade.loadAll with the selected Physical drawing id if one exists and there are no digital drawings ', () => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      const loadAllSpy = spyOn(takeoffFacade, 'loadAll');

      const drawingFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingFacade.selectedDrawing$ = of(null);

      const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
      estimatesFacade.selectedPhysicalDrawing$ = of(<any>{id: 'physical-drawing'});
      fixture.detectChanges();

      component.ngOnInit();

      expect(loadAllSpy).toHaveBeenCalledWith('physical-drawing');
    });

    it('should call takeoffFacade.unloadTakoff if there are no drawings associated with the estimate ', () => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      const unloadTakeoffSpy = spyOn(takeoffFacade, 'unloadTakeoff');

      const drawingFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingFacade.selectedDrawing$ = of(null);

      const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
      estimatesFacade.selectedPhysicalDrawing$ = of(null);
      fixture.detectChanges();

      component.ngOnInit();

      expect(unloadTakeoffSpy).toHaveBeenCalled();
    });

  });



  it('should get USD currency from EstimatesFacade and call getCurrencySymbol', () => {
    const estimateFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
    const expectedCurrency = Currency.USD;
    const expectedCurrencySymbol = '$';
    const getCurrentSymbolSpy = jasmine.createSpy('getCurrencySymbol').and.returnValue(expectedCurrencySymbol);

    spyOnProperty(estimateFacade, 'currency$').and.returnValue(of(expectedCurrency));
    spyOnProperty(helper, 'getCurrencySymbol').and.returnValue(getCurrentSymbolSpy);

    fixture = TestBed.createComponent(DetachedTicksheetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.currency$).toBeDefined;

    const emits = [];
    component.currency$.subscribe(data => {
      emits.push(data);
    });

    expect(emits.length).toBe(1);
    expect(expectedCurrency).toEqual(emits[0]);

    expect(component.currencySymbol$).toBeDefined;
    const emitsSymbol = [];
    component.currencySymbol$.subscribe(data => {
      emitsSymbol.push(data);
    });

    expect(emitsSymbol.length).toBe(1);
    expect(expectedCurrencySymbol).toEqual(emitsSymbol[0]);
    expect(helper.getCurrencySymbol).toHaveBeenCalled();
  });

  it('should get GBP currency from EstimatesFacade and call getCurrencySymbol', () => {
    const estimateFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
    const expectedCurrency = Currency.GBP;
    const expectedCurrencySymbol = '£';
    const getCurrentSymbolSpy = jasmine.createSpy('getCurrencySymbol').and.returnValue(expectedCurrencySymbol);

    spyOnProperty(estimateFacade, 'currency$').and.returnValue(of(expectedCurrency));
    spyOnProperty(helper, 'getCurrencySymbol').and.returnValue(getCurrentSymbolSpy);

    fixture = TestBed.createComponent(DetachedTicksheetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.currency$).toBeDefined;

    const emits = [];
    component.currency$.subscribe(data => {
      emits.push(data);
    });

    expect(emits.length).toBe(1);
    expect(expectedCurrency).toEqual(emits[0]);

    expect(component.currencySymbol$).toBeDefined;
    const emitsSymbol = [];
    component.currencySymbol$.subscribe(data => {
      emitsSymbol.push(data);
    });

    expect(emitsSymbol.length).toBe(1);
    expect(expectedCurrencySymbol).toEqual(emitsSymbol[0]);
    expect(helper.getCurrencySymbol).toHaveBeenCalled();
  });
});
