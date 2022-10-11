import { waitForAsync, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { DetachedTicksheetComponent } from './detached-ticksheet.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { DomSanitizer, By } from '@angular/platform-browser';
import { of, BehaviorSubject } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { Component, Input, Directive } from '@angular/core';
import { Routes, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { StateService, TakeoffFacade } from '@hcworkspace/hcui/legacy/takeoff/data-access';
import { TakeoffTicksheetComponent } from '../../components/takeoff-ticksheet/takeoff-ticksheet.component';
import { TakeoffDataModel } from '@hcworkspace/hcui/legacy/takeoff/model';
import { ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { PicklistsFacade } from '@hcworkspace/hcui/legacy/picklist/data-access';
import { InstructionsService } from '../../services/instructions.service';
import { CanvasCommandRequest, CANVAS_OBJECT_TYPE, COMMAND } from '@hcworkspace/shared/canvas-framework/model';

@Component({ selector: 'mep-drawing-select', template: '' })
class MepDrawingSelectTestDoubleComponent {}

@Component({ selector: 'mep-ticksheet-totals', template: '' })
class MepTicksheetTotalsTestDoubleComponent {
  @Input() align;
  @Input() currencySymbol$;
  @Input() fullScreenTicksheet;
}

@Component({ template: '' })
class FakeComponent {}

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
  @Input() mepSpinnerPosition;
}

class SanitizerStub {}

describe('DetachedTicksheetComponent', () => {
  let takeoffFacadeStub: TakeoffFacade;
  let drawingFacadeStub: DrawingsFacade;
  let instructionsServiceStub: InstructionsService;
  let picklistsStub: PicklistsFacade;
  let takeoffStateServiceStub: StateService;

  takeoffFacadeStub = <any>{
    loaded$: of([]),
    allTakeoff$: of([]),
    canvasMetrics$: of([]),
    auditTrail$: of([]),
    loadAll(id: any) {},
    deleteAllTakeoffByIds(id: any, ids: any) {},
    saveTakeoff(id: any, model: TakeoffDataModel) {},
    drawingSelected() {},
    unloadTakeoff() {},
    runCancelled() {},
    startRun() {},
    updateRun(options, metrics) {},
    endNewRun() {},
    deleteTakeoff() {},
    addCanvasCommand() {},
  };

  drawingFacadeStub = <any>{
    loaded$: of([]),
    loadAll() {},
    allDrawingScales$: of([]),
    selectedDrawing$: of(),
    selectedScale$: of({}),
    suggestedScale$: of({}),
    isDigitalDrawing$: of({}),
    loadAllScales() {},
    editDrawingScale(drawingId: string, newScale: any, oldScale: any) {},
  };

  instructionsServiceStub = <any>{
    showTakeoffInstructions$() {},
    showScaleInstructions$(show: boolean) {
      return of({});
    },
  };

  picklistsStub = <any>{
    isCreatingJobItem$: of(),
    isGettingPricing$: of(),
  };

  takeoffStateServiceStub = <any>{
    isUkLicense$: of(false),
    isEUContent$: of(false),
  };

  beforeEach(
    waitForAsync(() => {
      const routes: Routes = [{ path: 'summary', component: FakeComponent }];

      const estimatesFacadeStub = <any>{
        selectedEstimateId$: of(),
        selectedEstimate$: of(['123']),
        selectedPhysicalDrawing$: of(),
        currency$: of(null),
      };

      const toolsService = MockService(ToolsService);

      TestBed.configureTestingModule({
        imports: [
          HttpClientTestingModule,
          DevextremeTestDoublesModule,
          RouterTestingModule.withRoutes(routes),
          TranslocoTestingModule,
        ],
        declarations: [
          DetachedTicksheetComponent,
          MepDrawingSelectTestDoubleComponent,
          MepTicksheetTotalsTestDoubleComponent,
          MockComponent(TakeoffTicksheetComponent),
          FakeComponent,
          MepSpinnerDirectiveStub,
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: TakeoffFacade, useFactory: () => takeoffFacadeStub },
          { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
          { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
          { provide: DomSanitizer, useClass: SanitizerStub },
          { provide: ToolsService, useFactory: () => toolsService },
          { provide: InstructionsService, useFactory: () => instructionsServiceStub },
          { provide: PicklistsFacade, useFactory: () => picklistsStub },
          { provide: StateService, useValue: takeoffStateServiceStub },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {});

  it('should create', () => {
    const fixture = TestBed.createComponent(DetachedTicksheetComponent);
    const subject = fixture.componentInstance;
    expect(subject).toBeTruthy();
  });

  it('should include the current drawing name as part of the secondary payload when saving the takeoff', () => {
    const fixture = TestBed.createComponent(DetachedTicksheetComponent);
    const subject = fixture.componentInstance;

    const facade: TakeoffFacade = TestBed.inject(TakeoffFacade);
    const saveSpy = spyOn(facade, 'saveTakeoff');
    subject.activeDrawing = { id: 'id', name: 'drawing-a' };

    subject.onTicksheetDataEvent({ takeoff: { id: 'takeoffid' } });
    expect(saveSpy.calls.argsFor(0)[0].secondaryPayload.drawingName).toEqual('drawing-a');
  });

  describe('Load takeoff', () => {
    it('should reload take off for the selected digital drawing', fakeAsync(() => {
      const takeoffFacade: TakeoffFacade = TestBed.inject(TakeoffFacade);
      takeoffFacade.runCancelled = () => {};
      const unloadSpy = spyOn(takeoffFacade, 'unloadTakeoff');
      const loadAllSpy = spyOn(takeoffFacade, 'loadAll');

      const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedPhysicalDrawing$ = of(null);
      estimatesFacade.selectedEstimateId$ = of('estimate-id');

      const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.selectedDrawing$ = new BehaviorSubject(null);

      const fixture = TestBed.createComponent(DetachedTicksheetComponent);
      const subject = fixture.componentInstance;

      subject.ngOnInit();

      (drawingFacade.selectedDrawing$ as BehaviorSubject<any>).next({ id: 'digital-drawing' });
      tick(100);
      expect(unloadSpy).toHaveBeenCalled();
      expect(loadAllSpy).toHaveBeenCalledWith('digital-drawing');
    }));

    it('should reload take off for the selected physical drawing', fakeAsync(() => {
      const takeoffFacade: TakeoffFacade = TestBed.inject(TakeoffFacade);
      takeoffFacade.runCancelled = () => {};
      const unloadSpy = spyOn(takeoffFacade, 'unloadTakeoff');
      const loadAllSpy = spyOn(takeoffFacade, 'loadAll');

      const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedPhysicalDrawing$ = new BehaviorSubject(null);
      estimatesFacade.selectedEstimateId$ = of('estimate-id');

      const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.selectedDrawing$ = of(null);

      const fixture = TestBed.createComponent(DetachedTicksheetComponent);
      const subject = fixture.componentInstance;

      subject.ngOnInit();

      (estimatesFacade.selectedPhysicalDrawing$ as BehaviorSubject<any>).next({ id: 'physical-drawing' });
      tick(100);

      expect(unloadSpy).toHaveBeenCalled();
      expect(loadAllSpy).toHaveBeenCalledWith('physical-drawing');
    }));

    it('should reload take off for the estimate when "No Drawing" is selected', fakeAsync(() => {
      const takeoffFacade: TakeoffFacade = TestBed.inject(TakeoffFacade);
      takeoffFacade.runCancelled = () => {};
      const unloadSpy = spyOn(takeoffFacade, 'unloadTakeoff');
      const loadAllSpy = spyOn(takeoffFacade, 'loadAll');

      const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedPhysicalDrawing$ = of(null);
      estimatesFacade.selectedEstimateId$ = of('estimate-id');

      const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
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
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.currency$ = of(Currency.USD);

    const fixture = TestBed.createComponent(DetachedTicksheetComponent);
    fixture.detectChanges();

    const takeoffTicksheetStub: TakeoffTicksheetComponent = fixture.debugElement
      .query(By.directive(TakeoffTicksheetComponent))
      .injector.get(TakeoffTicksheetComponent);

    const emits = [];
    takeoffTicksheetStub.currencySymbol$.subscribe((symbol) => emits.push(symbol));

    expect(emits[0]).toEqual('$');
  });

  it('should display the GBP currency symbol when the currency has been defined as GBP', () => {
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.currency$ = of(Currency.GBP);
    const fixture = TestBed.createComponent(DetachedTicksheetComponent);
    fixture.detectChanges();

    const takeoffTicksheetStub: TakeoffTicksheetComponent = fixture.debugElement
      .query(By.directive(TakeoffTicksheetComponent))
      .injector.get(TakeoffTicksheetComponent);

    const emits = [];
    takeoffTicksheetStub.currencySymbol$.subscribe((symbol) => emits.push(symbol));

    expect(emits[0]).toEqual('£');
  });

  it('extractRawShape() should return parsed array', () => {
    // Arrange
    const fixture = TestBed.createComponent(DetachedTicksheetComponent);
    const component = fixture.componentInstance;
    const objects = [
      { rawShape: JSON.stringify({ type: CANVAS_OBJECT_TYPE.circle, id: 'abc' }) },
      { rawShape: JSON.stringify({ type: CANVAS_OBJECT_TYPE.line, id: 'def' }) },
    ];

    // Act
    const result = component.extractRawShape(objects);
    fixture.detectChanges();

    // Assert
    expect(result.length).toEqual(2);
    expect(result.find((obj) => obj.id === 'abc')).toBeTruthy();
    expect(result.find((obj) => obj.type === CANVAS_OBJECT_TYPE.line)).toBeTruthy();
  });

  describe('processCommandRequest()', () => {
    it('should call startRun()', () => {
      // Arrange
      const fixture = TestBed.createComponent(DetachedTicksheetComponent);
      const component = fixture.componentInstance;
      const takeoffFacade: TakeoffFacade = TestBed.inject(TakeoffFacade);
      const cmdRequestStub: CanvasCommandRequest = { command: COMMAND.startRun, commandArgs: null, message: '' };
      const facadeSpy = spyOn(takeoffFacade, 'startRun');

      // Act
      component.processCommandRequest(cmdRequestStub);
      fixture.detectChanges();

      // Assert
      expect(facadeSpy).toHaveBeenCalled();
    });

    it('should call updateRun()', () => {
      // Arrange
      const fixture = TestBed.createComponent(DetachedTicksheetComponent);
      const component = fixture.componentInstance;
      const takeoffFacade: TakeoffFacade = TestBed.inject(TakeoffFacade);
      const cmdRequestStub: CanvasCommandRequest = { command: COMMAND.updateRun, commandArgs: null, message: '' };
      const facadeSpy = spyOn(takeoffFacade, 'updateRun');

      // Act
      component.processCommandRequest(cmdRequestStub);
      fixture.detectChanges();

      // Assert
      expect(facadeSpy).toHaveBeenCalled();
    });

    it('should call endNewRun()', () => {
      // Arrange
      const fixture = TestBed.createComponent(DetachedTicksheetComponent);
      const component = fixture.componentInstance;
      component.activeDrawing = { id: 1 };
      const takeoffFacade: TakeoffFacade = TestBed.inject(TakeoffFacade);
      const cmdRequestStub: CanvasCommandRequest = { command: COMMAND.endRun, commandArgs: null, message: '' };
      const facadeSpy = spyOn(takeoffFacade, 'endNewRun');

      // Act
      component.processCommandRequest(cmdRequestStub);
      fixture.detectChanges();

      // Assert
      expect(facadeSpy).toHaveBeenCalled();
    });

    it('should call runCancelled()', () => {
      // Arrange
      const fixture = TestBed.createComponent(DetachedTicksheetComponent);
      const component = fixture.componentInstance;
      const takeoffFacade: TakeoffFacade = TestBed.inject(TakeoffFacade);
      const cmdRequestStub: CanvasCommandRequest = { command: COMMAND.cancelRun, commandArgs: null, message: '' };
      const facadeSpy = spyOn(takeoffFacade, 'runCancelled');

      // Act
      component.processCommandRequest(cmdRequestStub);
      fixture.detectChanges();

      // Assert
      expect(facadeSpy).toHaveBeenCalled();
    });

    it('should call addCanvasCommand()', () => {
      // Arrange
      const fixture = TestBed.createComponent(DetachedTicksheetComponent);
      const component = fixture.componentInstance;
      const takeoffFacade: TakeoffFacade = TestBed.inject(TakeoffFacade);
      const cmdRequestStub: CanvasCommandRequest = {
        command: COMMAND.hideAnnotationsByTakeoffIdsOnCanvas,
        commandArgs: null,
        message: '',
      };
      const facadeSpy = spyOn(takeoffFacade, 'addCanvasCommand');

      // Act
      component.processCommandRequest(cmdRequestStub);
      fixture.detectChanges();

      // Assert
      expect(facadeSpy).toHaveBeenCalled();
    });
  });

  it('navigateSummary() should route to /summary', () => {
    // Arrange
    const fixture = TestBed.createComponent(DetachedTicksheetComponent);
    const component = fixture.componentInstance;
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');

    // Act
    component.navigateSummary();
    fixture.detectChanges();

    // Assert
    expect(routerSpy).toHaveBeenCalledWith(['summary']);
  });

  it('onTicksheetCanvasEvent() should call processCommandRequest()', () => {
    // Arrange
    const fixture = TestBed.createComponent(DetachedTicksheetComponent);
    const component = fixture.componentInstance;
    const cmdRequestStub: CanvasCommandRequest = { command: '', commandArgs: null, message: '' };
    const processSpy = spyOn(component, 'processCommandRequest');

    // Act
    component.onTicksheetCanvasEvent(cmdRequestStub);
    fixture.detectChanges();

    // Assert
    expect(processSpy).toHaveBeenCalled();
  });
});
