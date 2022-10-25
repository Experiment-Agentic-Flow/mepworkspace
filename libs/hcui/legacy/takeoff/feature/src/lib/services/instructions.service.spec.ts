import { TestBed } from '@angular/core/testing';
import { InstructionsService } from './instructions.service';
import { of } from 'rxjs';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TakeoffFacade } from '@hcworkspace/hcui/legacy/takeoff/data-access';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';

describe('InstructionsService', () => {
  let takeoffFacadeStub: TakeoffFacade;
  let drawingsFacadeStub: DrawingsFacade;

  beforeEach(() => {
    takeoffFacadeStub = <any>{
      loaded$() {
        return;
      },
      allTakeoff$() {
        return;
      },
      isTicksheetCollapsed$() {
        return;
      },
    };

    drawingsFacadeStub = <any>{
      activeDrawingScale$() {
        return;
      },
      isDigitalDrawing$() {
        return;
      },
    };

    TestBed.configureTestingModule({
      providers: [
        InstructionsService,
        { provide: TakeoffFacade, useValue: takeoffFacadeStub },
        { provide: DrawingsFacade, useValue: drawingsFacadeStub },
      ],
    }).compileComponents();
  });

  it('should be created', () => {
    const service: InstructionsService = TestBed.inject(InstructionsService);
    expect(service).toBeTruthy();
  });

  it('should show takeoff instructions when conditions true', () => {
    const takeoffFacade: TakeoffFacade = TestBed.inject(TakeoffFacade);
    takeoffFacade.loaded$ = of(true);
    takeoffFacade.allTakeoff$ = of([]);

    const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.activeDrawingScale$ = of(<Scale>{ id: 'a' });

    const service: InstructionsService = TestBed.inject(InstructionsService);

    const emits = [];
    service.showTakeoffInstructions$().subscribe((result) => {
      emits.push(result);
    });

    expect(emits[0]).toBe(true);
  });

  it('should not show takeoff instructions when conditions false', () => {
    const takeoffFacade: TakeoffFacade = TestBed.inject(TakeoffFacade);
    takeoffFacade.loaded$ = of(false);
    takeoffFacade.allTakeoff$ = of([]);

    const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.activeDrawingScale$ = of(<Scale>{ id: 'a' });

    const service: InstructionsService = TestBed.inject(InstructionsService);

    const emits = [];
    service.showTakeoffInstructions$().subscribe((result) => {
      emits.push(result);
    });

    expect(emits[0]).toBe(false);
  });

  it('should show scale instructions when conditions true', () => {
    const takeoffFacade: TakeoffFacade = TestBed.inject(TakeoffFacade);
    takeoffFacade.isTicksheetCollapsed$ = of(false);
    takeoffFacade.allTakeoff$ = of([]);

    const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.activeDrawingScale$ = of(null);
    drawingFacade.isDigitalDrawing$ = of(true);

    const service: InstructionsService = TestBed.inject(InstructionsService);

    const emits = [];
    service.showScaleInstructions$(true).subscribe((result) => {
      emits.push(result);
    });

    expect(emits[0]).toBe(true);
  });

  it('should not show scale instructions when conditions false', () => {
    const takeoffFacade: TakeoffFacade = TestBed.inject(TakeoffFacade);
    takeoffFacade.isTicksheetCollapsed$ = of(false);
    takeoffFacade.allTakeoff$ = of([]);

    const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.activeDrawingScale$ = of(null);
    drawingFacade.isDigitalDrawing$ = of(false);

    const service: InstructionsService = TestBed.inject(InstructionsService);

    const emits = [];
    service.showScaleInstructions$(true).subscribe((result) => {
      emits.push(result);
    });

    expect(emits[0]).toBe(false);
  });
});
