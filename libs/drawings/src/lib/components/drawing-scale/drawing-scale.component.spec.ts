import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingScaleComponent } from './drawing-scale.component';
import { DxDropDownBoxModule, DxSelectBoxModule, DxTextBoxModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { of } from 'rxjs';
import { DrawingsConfig } from '../../config/drawings.config';
import { PersistConfigService, EstimatesFacade } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { LogsFacade } from '@hcworkspace/logger';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('DrawingScaleComponent', () => {
  let component: DrawingScaleComponent;
  let fixture: ComponentFixture<DrawingScaleComponent>;
  let storeStub: Store<any>;
  let drawingFacadeStub: DrawingsFacade;
  let drawingFacade: DrawingsFacade;

  drawingFacadeStub = <any> {
    loaded$: of([]),
    allDrawingScales$: of([]),
    editDrawingScale() {},
    selectedScale$: of({}),
    suggestedScale$: of({}),
    loadAllScales() {},
    selectDrawingScale() {},
    saveCalibratedDrawingScale() {}

  }

  const estimateFacadeStub = {
    isSelectedEstimateImperial$: of(),
  };

  const activeDrawing = {
          id: 'mockDrawingId1',
          name: 'MockSVGDrawing',
          src: '../../assets/testDrawings/Topkapi_Palace_plan.svg',
          scale: {
            id: 'scale1',
            name: '1 = 10 feet',
            screenLength: 1.0,
            scaleType: 'Engineering',
            screenUoM: {
              id: '5786b056abcf3357ba547080',
              name: 'Inches',
              abbreviation: 'In',
              isMetric: false
            },
            drawingLength: 10.0,
            drawingUoM: {
              id: '57868145abcf3357ba547073',
              name: 'Feet',
              abbreviation: 'ft',
              isMetric: false
            },
            order: 200
          }
        };


  beforeEach(async(() => {

    const logsFacade: LogsFacade = <any> {
      get allLogs$() {return;},
      loadUserLogs() {},
      saveLog(op, msg) {}
    }

    const translocoServiceStub: TranslocoService = <any>{
      translate() {},
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false
      },
      getActiveLang() {},
      langChanges$: of()
    }

    storeStub = <any>{ select() { return of(); }, dispatch() {}, pipe() {} };
    TestBed.configureTestingModule({
      declarations: [ DrawingScaleComponent ],
      imports: [DxDropDownBoxModule, DxSelectBoxModule, DxTextBoxModule, FormsModule, HttpClientTestingModule, TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        { provide: Store, useFactory: () => storeStub },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub},
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub},
        { provide: DrawingsConfig, useValue: {}},
        { provide: PersistConfigService, useValue: {} },
        { provide: LogsFacade, useFactory: () => logsFacade},
        {provide: TranslocoService, useFactory: () => translocoServiceStub}

      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingScaleComponent);
    component = fixture.componentInstance;
    component.activeDrawing = activeDrawing;
    spyOn(component.scaleChangedEvent, 'emit');
    spyOn(component, 'cancelCalibrate').and.callThrough();
    spyOn(component.calibrateScaleEvent, 'emit');
    spyOn(component.cancelCalibrateScaleEvent, 'emit');
    spyOn(component.calibrateKnownLengthChangedEvent, 'emit');
    drawingFacade = TestBed.get(DrawingsFacade);
    spyOn(drawingFacade, 'selectDrawingScale');
    spyOn(drawingFacade, 'editDrawingScale');
    spyOn(drawingFacade, 'saveCalibratedDrawingScale');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit a set scale event if set scale by id is successful', ()=>{
    component.setScale();
    expect(component.scaleChangedEvent.emit).toHaveBeenCalled();
  })

  it('should set UoM when onUomChanged is called', ()=>{
    component.onUomChanged({ selectedItem: { name: 'NEWUOM'}});
    expect(component.knownLength.uom.name).toBe('NEWUOM');
  })

  it('should call selectDrawingScale on previous drawing scale changed', ()=>{
    component.onPreviousDrawingScaleChanged({value: {id:'newValue'}});
    expect(drawingFacade.selectDrawingScale).toHaveBeenCalled();
  })

  it('should call selectDrawingScale on scale changed', ()=>{
    component.onScaleChanged({id:'newValue'});
    expect(drawingFacade.selectDrawingScale).toHaveBeenCalled();
  })

  it('should call selectDrawingScale on scale changed', ()=>{
    component.onScaleChanged({id:'newValue'});
    expect(drawingFacade.selectDrawingScale).toHaveBeenCalled();
  })

  it('should emit a calibrateScale event if calibrate scale called with a knownlength', ()=>{
    component.knownLength.value = 10;
    component.calibrateScale();
    expect(component.calibrateScaleEvent.emit).toHaveBeenCalled();
    expect(component.calibrationStarted).toBeTruthy();
  })

  it('should emit a calibrateScale event if calibrate scale values changed', ()=>{
    component.knownLength.value = 10;
    component.calibrationStarted = true;
    component.calibrationValuesChanged();
    expect(component.calibrateKnownLengthChangedEvent.emit).toHaveBeenCalled();
    expect(component.calibrationStarted).toBeTruthy();
  })

  it('should emit a cancelcalibrateScale event if cancel calibrate called', ()=>{
    component.cancelCalibrate();
    expect(component.cancelCalibrateScaleEvent.emit).toHaveBeenCalled();
    expect(component.calibrationStarted).toBeFalsy();
    expect(component.calculatedScale).toBeFalsy();
  })

  it('should save new calculated scale and emit event if setCalibratedScale called', ()=>{
    const calculatedScale = {
      identifier: {},
      screenLength: 0,
      drawingLength: 0,
      screenUoM: {id:'', name:'', abbreviation:'', isMetric:false},
      drawingUoM: {id:'', name:'', abbreviation:'', isMetric:false},
      name: '',
      id: '',
      drawingId: '',
      order:0,
      scaleType:1
    }
    const newActiveDrawing = {
      id: 'activeDrawing',
      scaleId: ''
    }
    component.calculatedScale = calculatedScale;
    component.activeDrawing = newActiveDrawing;

    component.setCalibratedScale();

    expect(drawingFacade.saveCalibratedDrawingScale).toHaveBeenCalled();
    expect(drawingFacade.editDrawingScale).toHaveBeenCalled();
    expect(component.scaleChangedEvent.emit).toHaveBeenCalled();
    expect(component.cancelCalibrate).toHaveBeenCalled();
  })

  it('should save new scale and emit event if setSuggestedScale called', ()=>{
    const suggestedScale = {
      identifier: {},
      screenLength: 0,
      drawingLength: 0,
      screenUoM: {id:'', name:'', abbreviation:'', isMetric:false},
      drawingUoM: {id:'', name:'', abbreviation:'', isMetric:false},
      name: 'name',
      id: '',
      drawingId: '',
      order:0,
      scaleType:1
    }
    const newActiveDrawing = {
      id: 'activeDrawing',
      scaleId: ''
    }
    component.suggestedScale = suggestedScale;
    component.activeDrawing = newActiveDrawing;

    component.setSuggestedScale();

    expect(drawingFacade.editDrawingScale).toHaveBeenCalled();
    expect(component.scaleChangedEvent.emit).toHaveBeenCalled();
    expect(component.cancelCalibrate).toHaveBeenCalled();
  });

  it('should translate units of measurement', () => {
    const translocoService: TranslocoService = TestBed.get(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate');

    component.ngOnInit();

    expect(translationSpy).toHaveBeenCalledTimes(2);
  });

});
