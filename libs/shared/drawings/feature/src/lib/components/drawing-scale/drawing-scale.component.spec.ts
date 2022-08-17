import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingScaleComponent } from './drawing-scale.component';
import { DxDropDownBoxModule, DxSelectBoxModule, DxTextBoxModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { DrawingsDataAccessConfig, DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';

import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { SimpleChanges, SimpleChange } from '@angular/core';
import { Scale } from '@hcworkspace/data-models/estimate-models';

describe('DrawingScaleComponent', () => {
  let component: DrawingScaleComponent;
  let fixture: ComponentFixture<DrawingScaleComponent>;
  let storeStub: Store<any>;
  let drawingFacadeStub: DrawingsFacade;
  let drawingFacade: DrawingsFacade;

  drawingFacadeStub = <any>{
    loaded$: of([]),
    allDrawingScales$: of([]),
    editDrawingScale() {},
    selectedScale$: of({}),
    suggestedScale$: of({}),
    loadAllScales() {},
    selectDrawingScale() {},
    saveCalibratedDrawingScale() {},
    setCalibratedDrawingScale() {},
  };

  const estimateFacadeStub = {
    isSelectedEstimateImperial$: of(),
  };

  const activeDrawing = {
    id: 'mockDrawingId1',
    name: 'MockSVGDrawing',
    src: '../../assets/testDrawings/testPlan.svg',
    scale: {
      id: 'scale1',
      name: '1 = 10 feet',
      screenLength: 1.0,
      scaleType: 'Engineering',
      screenUoM: {
        id: '5786b056abcf3357ba547080',
        name: 'Inches',
        abbreviation: 'In',
        isMetric: false,
      },
      drawingLength: 10.0,
      drawingUoM: {
        id: '57868145abcf3357ba547073',
        name: 'Feet',
        abbreviation: 'ft',
        isMetric: false,
      },
      order: 200,
    },
  };

  const calculatedScale = {
    identifier: {},
    screenLength: 4242,
    drawingLength: 42,
    screenUoM: { id: '', name: '', abbreviation: '', isMetric: false },
    drawingUoM: { id: '', name: '', abbreviation: '', isMetric: false },
    name: '',
    id: '',
    drawingId: '',
    order: 0,
    scaleType: 1,
  };

  beforeEach(
    waitForAsync(() => {
      const logsFacade: LogsFacade = <any>{
        get allLogs$() {
          return;
        },
        loadUserLogs() {},
        saveLog(op, msg) {},
      };

      const translocoServiceStub: TranslocoService = <any>{
        translate() {},
        config: {
          availableLangs: ['en-GB', 'en-US'],
          defaultLang: 'en-US',
          reRenderOnLangChange: false,
        },
        getActiveLang() {},
        langChanges$: of(),
      };

      storeStub = <any>{
        select() {
          return of();
        },
        dispatch() {},
        pipe() {},
      };
      TestBed.configureTestingModule({
        declarations: [DrawingScaleComponent],
        imports: [
          DxDropDownBoxModule,
          DxSelectBoxModule,
          DxTextBoxModule,
          FormsModule,
          HttpClientTestingModule,
          TranslocoTestingModule,
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: Store, useFactory: () => storeStub },
          { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
          { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
          { provide: DrawingsDataAccessConfig, useValue: {} },
          { provide: LogsFacade, useFactory: () => logsFacade },
          { provide: TranslocoService, useFactory: () => translocoServiceStub },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingScaleComponent);
    component = fixture.componentInstance;
    component.activeDrawing = activeDrawing;
    spyOn(component.scaleChangedEvent, 'emit');
    spyOn(component.calibrateScaleEvent, 'emit');
    spyOn(component.cancelCalibrateScaleEvent, 'emit');
    spyOn(component.calibrateKnownLengthChangedEvent, 'emit');
    drawingFacade = TestBed.inject(DrawingsFacade);
    spyOn(drawingFacade, 'selectDrawingScale');
    spyOn(drawingFacade, 'editDrawingScale');
    spyOn(drawingFacade, 'saveCalibratedDrawingScale');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit a set scale event if set scale by id is successful', () => {
    component.setScale();
    expect(component.scaleChangedEvent.emit).toHaveBeenCalled();
  });

  it('should call loadAllScales when the activeDrawing property is set', () => {
    const loadAllScalesSpy = spyOn(drawingFacade, 'loadAllScales');

    component.activeDrawing = { id: 'test' };

    expect(loadAllScalesSpy).toHaveBeenCalled();
  });

  describe('onUomChanged()', () => {
    it('should set knownLength.uom and call calibrationValuesChanged()', () => {
      component.calibrationStarted = true;
      const changedSpy = spyOn(component, 'calibrationValuesChanged');

      component.onUomChanged({ selectedItem: { name: 'NEWUOM' } });

      expect(component.knownLength.uom.name).toBe('NEWUOM');
      expect(changedSpy).toHaveBeenCalled();
    });

    it('should set knownLength.uom and call calibrateScale()', () => {
      component.calibrationStarted = false;
      const calibrateSpy = spyOn(component, 'calibrateScale');

      component.onUomChanged({ selectedItem: { name: 'NEWUOM' } });

      expect(component.knownLength.uom.name).toBe('NEWUOM');
      expect(calibrateSpy).toHaveBeenCalled();
    });
  });

  it('should call selectDrawingScale on previous drawing scale changed', () => {
    component.onPreviousDrawingScaleChanged({ value: { id: 'newValue' } });
    expect(drawingFacade.selectDrawingScale).toHaveBeenCalled();
  });

  it('should call selectDrawingScale on scale changed', () => {
    component.onScaleChanged({ id: 'newValue' });
    expect(drawingFacade.selectDrawingScale).toHaveBeenCalled();
  });

  it('should call selectDrawingScale on scale changed', () => {
    component.onScaleChanged({ id: 'newValue' });
    expect(drawingFacade.selectDrawingScale).toHaveBeenCalled();
  });

  it('should emit a calibrateScale event if calibrate scale called with a knownlength', () => {
    component.knownLength.value = 10;
    component.calibrateScale();
    expect(component.calibrateScaleEvent.emit).toHaveBeenCalled();
    expect(component.calibrationStarted).toBeTruthy();
  });

  it('should emit a calibrateScale event if calibrate scale values changed', () => {
    component.knownLength.value = 10;
    component.calibrationStarted = true;
    component.calibrationValuesChanged();
    expect(component.calibrateKnownLengthChangedEvent.emit).toHaveBeenCalled();
    expect(component.calibrationStarted).toBeTruthy();
  });

  it('should emit a cancelcalibrateScale event if cancel calibrate called', () => {
    component.cancelCalibrate();
    expect(component.cancelCalibrateScaleEvent.emit).toHaveBeenCalled();
    expect(component.calibrationStarted).toBeFalsy();
    expect(component.calculatedScale).toBeFalsy();
  });

  describe('setCalibratedScale()', () => {
    it('should save new calculated scale, emit event, and have an english scale name', () => {
      const newActiveDrawing = { id: 'activeDrawing', scaleId: '' };
      component.calculatedScale = calculatedScale;
      component.activeDrawing = newActiveDrawing;
      const cancelSpy = spyOn(component, 'cancelCalibrate');

      component.setCalibratedScale();

      expect(drawingFacade.saveCalibratedDrawingScale).toHaveBeenCalled();
      expect(drawingFacade.editDrawingScale).toHaveBeenCalled();
      expect(component.scaleChangedEvent.emit).toHaveBeenCalled();
      expect(cancelSpy).toHaveBeenCalled();
      expect(component.calculatedScale.name).toEqual('101.00" = 1\'');
    });

    it('should save new calculated scale, emit event, and have a metric scale name', () => {
      const newActiveDrawing = { id: 'activeDrawing', scaleId: '' };
      const metricDrawingUoM = { id: '', name: '', abbreviation: '', isMetric: true };
      component.calculatedScale = { ...calculatedScale, drawingUoM: metricDrawingUoM };
      component.activeDrawing = newActiveDrawing;
      const cancelSpy = spyOn(component, 'cancelCalibrate');

      component.setCalibratedScale();

      expect(drawingFacade.saveCalibratedDrawingScale).toHaveBeenCalled();
      expect(drawingFacade.editDrawingScale).toHaveBeenCalled();
      expect(component.scaleChangedEvent.emit).toHaveBeenCalled();
      expect(cancelSpy).toHaveBeenCalled();
      expect(component.calculatedScale.name).toEqual('4242.00cm = 42.00m');
    });
  });

  it('should save new scale and emit event if setSuggestedScale called', () => {
    const suggestedScale = {
      identifier: {},
      screenLength: 0,
      drawingLength: 0,
      screenUoM: { id: '', name: '', abbreviation: '', isMetric: false },
      drawingUoM: { id: '', name: '', abbreviation: '', isMetric: false },
      name: 'name',
      id: '',
      drawingId: '',
      order: 0,
      scaleType: 1,
    };
    const newActiveDrawing = {
      id: 'activeDrawing',
      scaleId: '',
    };
    component.suggestedScale = suggestedScale;
    component.activeDrawing = newActiveDrawing;
    const cancelSpy = spyOn(component, 'cancelCalibrate');

    component.setSuggestedScale();

    expect(drawingFacade.editDrawingScale).toHaveBeenCalled();
    expect(component.scaleChangedEvent.emit).toHaveBeenCalled();
    expect(cancelSpy).toHaveBeenCalled();
  });

  it('should translate units of measurement', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate');

    component.ngOnInit();

    expect(translationSpy).toHaveBeenCalledTimes(2);
  });

  describe('streamSelectedEstimateMeasurementSystem()', () => {
    it('should set knownLengthId corresponding to "feet" ', () => {
      component.knownLengthId = undefined;
      const estimateFacadeStub = TestBed.inject(EstimatesFacade);
      estimateFacadeStub.isSelectedEstimateImperial$ = of(true);

      component.streamSelectedEstimateMeasurementSystem();
      fixture.detectChanges();

      expect(component.knownLengthId).toEqual('57868145abcf3357ba547073');
    });

    it('should set knownLengthId corresponding to "meters" ', () => {
      component.knownLengthId = undefined;
      const estimateFacadeStub = TestBed.inject(EstimatesFacade);
      estimateFacadeStub.isSelectedEstimateImperial$ = of(false);

      component.streamSelectedEstimateMeasurementSystem();
      fixture.detectChanges();

      expect(component.knownLengthId).toEqual('5786afa0abcf3357ba547074');
    });

    it('should NOT set knownLengthId', () => {
      component.knownLengthId = undefined;
      const estimateFacadeStub = TestBed.inject(EstimatesFacade);
      estimateFacadeStub.isSelectedEstimateImperial$ = of();

      component.streamSelectedEstimateMeasurementSystem();
      fixture.detectChanges();

      expect(component.knownLengthId).toBeUndefined();
    });
  });

  it('ngOnChanges() should call setCalibratedDrawingScale()', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade);
    const setSpy = spyOn(drawingFacadeStub, 'setCalibratedDrawingScale');
    const expected = { id: 'abc123' };
    const currentValue = expected;
    const previousValue = {};
    const changes: SimpleChanges = {
      calculatedScale: new SimpleChange(previousValue, currentValue, false),
    };

    component.ngOnChanges(changes);

    expect(setSpy).toHaveBeenCalledWith(expected as Scale);
  });

  describe('cancelScale()', () => {
    it('should call scaleSelectBox reset()', () => {
      const boxStub = { instance: { reset: () => {} } };
      const resetSpy = spyOn(boxStub.instance, 'reset');
      component.scaleSelectBox = boxStub;
      component.customScale = undefined;

      component.cancelScale();

      expect(resetSpy).toHaveBeenCalled();
      expect(component.customScale).toEqual(false);
    });

    it('should call unitOfMeasureSelectBox reset()', () => {
      const boxStub = { instance: { reset: () => {} } };
      const resetSpy = spyOn(boxStub.instance, 'reset');
      component.unitOfMeasureSelectBox = boxStub;
      component.customScale = true;

      component.cancelScale();

      expect(resetSpy).toHaveBeenCalled();
      expect(component.customScale).toEqual(false);
    });
  });

  it('cancelEditScale() should emit', () => {
    const emitSpy = spyOn(component.cancelEditActiveScale, 'emit');
    component.cancelEditScale();
    expect(emitSpy).toHaveBeenCalled();
  });
});
