import { EMPTY } from 'rxjs';
import { TakeoffStateService } from './takeoff-state.service';
import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/persist';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { DrawingsFacade, Drawing } from '@hcworkspace/drawings';
import { of } from 'rxjs';

describe('TakeoffStateService', () => {
  beforeEach(() => {
    const licenseFacadeStub: LicenseFacade = <any>{
      isUkLicenseFlag$: EMPTY,
      featureFlagData$: EMPTY,
      isEUContent$: EMPTY,
      isCHLicenseFlag$: EMPTY,
      featureCountLength$: EMPTY
    };

    const estimatesFacadeStub: EstimatesFacade = <any>{
      selectedEstimateId$: EMPTY
    };

    const drawingsFacadeStub: DrawingsFacade = <any>{
      allDrawings$: EMPTY
    };

    TestBed.configureTestingModule({
      providers: [
        TakeoffStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub }
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.get(TakeoffStateService);
    expect(subject).toBeTruthy();
  });

  it('should set "isUkLicense$" to value of "isUkLicenseFlag$" flag from the license facade', () => {
    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.isUkLicenseFlag$ = of(true);
    licenseFacade.featureCountLength$ = of(true);

    const emits = [];
    const subject = TestBed.get(TakeoffStateService);
    subject.isUkLicense$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "featureFlagData$" to value of "featureFlagData$" flag from the license facade', () => {
    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.featureFlagData$ = of(true);
    licenseFacade.featureCountLength$ = of(true);

    const emits = [];
    const subject = TestBed.get(TakeoffStateService);
    subject.featureFlagData$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "isEUContent$" to value of "isEUContent$" flag from the license facade', () => {
    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.isEUContent$ = of({});
    licenseFacade.featureCountLength$ = of(true);

    const emits = [];
    const subject = TestBed.get(TakeoffStateService);
    subject.isEUContent$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual({});
  });

  it('should set "isCHLicense$" to value of "isCHLicenseFlag$" flag from the license facade', () => {
    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.isCHLicenseFlag$ = of(true);
    licenseFacade.featureCountLength$ = of(true);

    const emits = [];
    const subject = TestBed.get(TakeoffStateService);
    subject.isCHLicense$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "hasUploadedDrawings$" to true when there is a drawing in state which belongs to the currently selected estimateId that is also digital', () => {
    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.featureCountLength$ = of(true);

    const estimatesFacade = TestBed.get(EstimatesFacade);
    estimatesFacade.selectedEstimateId$ = of('selectedEstimateId');

    const drawingsFacade = TestBed.get(DrawingsFacade);
    drawingsFacade.allDrawings$ = of([
      {
        id: 'testId',
        estimateId: 'selectedEstimateId',
        isDigitalDrawing: true
      } as Drawing
    ]);

    const emits = [];
    const subject = TestBed.get(TakeoffStateService);
    subject.hasUploadedDrawings$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "hasUploadedDrawings$" to false when there is a drawing in state which belongs to the currently selected estimateId, but the drawing is not digital/"no drawing" option', () => {
    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.featureCountLength$ = of(true);

    const estimatesFacade = TestBed.get(EstimatesFacade);
    estimatesFacade.selectedEstimateId$ = of('selectedEstimateId');

    const drawingsFacade = TestBed.get(DrawingsFacade);
    drawingsFacade.allDrawings$ = of([
      {
        id: 'testId',
        estimateId: 'selectedEstimateId',
        isDigitalDrawing: false,
        name: 'No drawing'
      } as Drawing
    ]);

    const emits = [];
    const subject = TestBed.get(TakeoffStateService);
    subject.hasUploadedDrawings$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual(false);
  });

  it('should set "hasUploadedDrawings$" to false when there is not a drawing in state which belongs to the currently selected estimateId', () => {
    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.featureCountLength$ = of(true);

    const estimatesFacade = TestBed.get(EstimatesFacade);
    estimatesFacade.selectedEstimateId$ = of('selectedEstimateId');

    const drawingsFacade = TestBed.get(DrawingsFacade);
    drawingsFacade.allDrawings$ = of([
      {
        id: 'testId',
        estimateId: 'otherEstimateId',
        isDigitalDrawing: true
      } as Drawing
    ]);

    const emits = [];
    const subject = TestBed.get(TakeoffStateService);
    subject.hasUploadedDrawings$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual(false);
  });

  it('should set "hasUploadedDrawings$" to false when when the featureCountLength feature flag is disabled', () => {
    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.featureCountLength$ = of(false);

    const estimatesFacade = TestBed.get(EstimatesFacade);
    estimatesFacade.selectedEstimateId$ = of('selectedEstimateId');

    const drawingsFacade = TestBed.get(DrawingsFacade);
    drawingsFacade.allDrawings$ = of([
      {
        id: 'testId',
        estimateId: 'selectedEstimateId',
        isDigitalDrawing: true,
        name: 'No drawing'
      } as Drawing
    ]);


    const emits = [];
    const subject = TestBed.get(TakeoffStateService);
    subject.hasUploadedDrawings$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual(false);
  });
});
