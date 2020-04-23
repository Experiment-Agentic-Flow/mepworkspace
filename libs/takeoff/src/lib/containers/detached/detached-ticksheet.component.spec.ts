import { async, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { DetachedTicksheetComponent } from './detached-ticksheet.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DrawingsConfig, DrawingsFacade } from '@hcworkspace/drawings';
import { PersistConfigService, EstimatesFacade, TakeoffFacade, PicklistsFacade, TicksheetService } from '@hcworkspace/persist';
import { DomSanitizer, By } from '@angular/platform-browser';
import { of, BehaviorSubject } from 'rxjs';
import { DataPersistence } from '@nrwl/nx';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Component, Input, Directive } from '@angular/core';
import { Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent } from 'ng-mocks';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import * as helper from '@angular/common';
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
  getTools(licenseType, detached) {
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
  let takeoffFacadeStub: TakeoffFacade;
  let drawingFacadeStub: DrawingsFacade;
  let ticksheetStub: TicksheetService;
  let picklistsStub: PicklistsFacade;
  let takeoffStateServiceStub: StateService;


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
    runCancelled() {}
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

  picklistsStub = <any>{
    isCreatingJobItem$: of(),
    isGettingPricing$: of()
  };

  takeoffStateServiceStub = <any>{
    isUkLicense$: of(false),
    isEUContent$: of(false)
  };

  beforeEach(async(() => {
    const routes: Routes = [
      { path: 'summary', component: FakeComponent }
    ];

    const estimatesFacadeStub = <any>{
      selectedEstimateId$: of(),
      selectedEstimates$: of(['123']),
      selectedPhysicalDrawing$: of(),
      currency$: of(null)
    }

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        DevextremeTestDoublesModule,
        RouterTestingModule.withRoutes(routes),
        TranslocoTestingModule
      ],
      declarations: [DetachedTicksheetComponent,
        MepDrawingSelectTestDoubleComponent,
        MepTicksheetTotalsTestDoubleComponent,
        MockComponent(TakeoffTicksheetComponent),
        FakeComponent, BusyStubDirective],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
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
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(DetachedTicksheetComponent);
    const subject = fixture.componentInstance;
    expect(subject).toBeTruthy();
  });

  it('should include the current drawing name as part of the secondary payload when saving the takeoff', () => {

    const fixture = TestBed.createComponent(DetachedTicksheetComponent);
    const subject = fixture.componentInstance;

    const facade: TakeoffFacade = TestBed.get(TakeoffFacade);
    const saveSpy = spyOn(facade, 'saveTakeoff');
    subject.activeDrawing = { id: 'id', name: 'drawing-a' };

    subject.onTicksheetDataEvent({ takeoff: { id: 'takeoffid' } });
    expect(saveSpy.calls.argsFor(0)[0].secondaryPayload.drawingName).toEqual('drawing-a');
  });

  describe('Load takeoff', () => {

    it('should reload take off for the selected digital drawing', fakeAsync(() => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.runCancelled = ()=>{}
      const unloadSpy = spyOn(takeoffFacade, 'unloadTakeoff');
      const loadAllSpy = spyOn(takeoffFacade, 'loadAll');

      const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
      estimatesFacade.selectedPhysicalDrawing$ = of(null);
      estimatesFacade.selectedEstimateId$ = of('estimate-id');

      const drawingFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingFacade.selectedDrawing$ = new BehaviorSubject(null);

      const fixture = TestBed.createComponent(DetachedTicksheetComponent);
      const subject = fixture.componentInstance;

      subject.ngOnInit();

      (drawingFacade.selectedDrawing$ as BehaviorSubject<any>).next({id: 'digital-drawing'});
      tick(100);
      expect(unloadSpy).toHaveBeenCalled()
      expect(loadAllSpy).toHaveBeenCalledWith('digital-drawing');
    }));

    it('should reload take off for the selected physical drawing', fakeAsync(() => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.runCancelled = ()=>{}
      const unloadSpy = spyOn(takeoffFacade, 'unloadTakeoff');
      const loadAllSpy = spyOn(takeoffFacade, 'loadAll');

      const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
      estimatesFacade.selectedPhysicalDrawing$ = new BehaviorSubject(null);
      estimatesFacade.selectedEstimateId$ = of('estimate-id');

      const drawingFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingFacade.selectedDrawing$ = of(null);

      const fixture = TestBed.createComponent(DetachedTicksheetComponent);
      const subject = fixture.componentInstance;

      subject.ngOnInit();

      (estimatesFacade.selectedPhysicalDrawing$ as BehaviorSubject<any>).next({id: 'physical-drawing'});
      tick(100);

      expect(unloadSpy).toHaveBeenCalled();
      expect(loadAllSpy).toHaveBeenCalledWith('physical-drawing');
    }));

    it('should reload take off for the estimate when "No Drawing" is selected', fakeAsync(() => {
      const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
      takeoffFacade.runCancelled = ()=>{}
      const unloadSpy = spyOn(takeoffFacade, 'unloadTakeoff');
      const loadAllSpy = spyOn(takeoffFacade, 'loadAll');

      const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
      estimatesFacade.selectedPhysicalDrawing$ = of(null)
      estimatesFacade.selectedEstimateId$ = of('estimate-id');

      const drawingFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
      drawingFacade.selectedDrawing$ = of(null);

      const fixture = TestBed.createComponent(DetachedTicksheetComponent);
      const subject = fixture.componentInstance;

      subject.ngOnInit();
      tick(100);

      expect(unloadSpy).toHaveBeenCalled();
      expect(loadAllSpy).toHaveBeenCalledWith('estimate-id');
    }));
  });

  it('should display the USD currency symbol when the currency has been defined as US Dollars', () => {

    const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
    estimatesFacade.currency$ = of(Currency.USD);

    const fixture = TestBed.createComponent(DetachedTicksheetComponent);
    fixture.detectChanges();

    const takeoffTicksheetStub: TakeoffTicksheetComponent = fixture.debugElement
    .query(By.directive(TakeoffTicksheetComponent)).injector.get(TakeoffTicksheetComponent);

    const emits = [];
    takeoffTicksheetStub.currencySymbol$.subscribe(symbol => emits.push(symbol));

    expect(emits[0]).toEqual('$');
  });

  it('should display the GBP currency symbol when the currency has been defined as GBP', () => {

    const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
    estimatesFacade.currency$ = of(Currency.GBP);
    const fixture = TestBed.createComponent(DetachedTicksheetComponent);
    fixture.detectChanges();

    const takeoffTicksheetStub: TakeoffTicksheetComponent = fixture.debugElement
    .query(By.directive(TakeoffTicksheetComponent)).injector.get(TakeoffTicksheetComponent);

    const emits = [];
    takeoffTicksheetStub.currencySymbol$.subscribe(symbol => emits.push(symbol));

    expect(emits[0]).toEqual('£');
  });
});
