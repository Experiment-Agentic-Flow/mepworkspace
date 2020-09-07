import { TestBed } from '@angular/core/testing';
import { InstructionsService } from './instructions.service';
import { DrawingsFacade } from '@hcworkspace/drawings';
import { of } from 'rxjs';
import { TakeoffFacade } from '../+state/takeoff.facade';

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
      }
    };

    drawingsFacadeStub = <any>{
      activeDrawingScale$() {
        return;
      },
      isDigitalDrawing$() {
        return;
      }
    };

    TestBed.configureTestingModule({
      providers: [
        InstructionsService,
        { provide: TakeoffFacade, useValue: takeoffFacadeStub },
        { provide: DrawingsFacade, useValue: drawingsFacadeStub }
      ]
    }).compileComponents();
  });

  it('should be created', () => {
    const service: InstructionsService = TestBed.get(InstructionsService);
    expect(service).toBeTruthy();
  });

  it('should show takeoff instructions when conditions true', () => {
    const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
    takeoffFacade.loaded$ = of(true);
    takeoffFacade.allTakeoff$ = of([]);

    const drawingFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingFacade.activeDrawingScale$ = of({ id: 'a' });

    const service: InstructionsService = TestBed.get(InstructionsService);

    const emits = [];
    service.showTakeoffInstructions$().subscribe(result => {
      emits.push(result);
    });

    expect(emits[0]).toBe(true);
  });

  it('should not show takeoff instructions when conditions false', () => {
    const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
    takeoffFacade.loaded$ = of(false);
    takeoffFacade.allTakeoff$ = of([]);

    const drawingFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingFacade.activeDrawingScale$ = of({ id: 'a' });

    const service: InstructionsService = TestBed.get(InstructionsService);

    const emits = [];
    service.showTakeoffInstructions$().subscribe(result => {
      emits.push(result);
    });

    expect(emits[0]).toBe(false);
  });

  it('should show scale instructions when conditions true', () => {
    const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
    takeoffFacade.isTicksheetCollapsed$ = of(false);
    takeoffFacade.allTakeoff$ = of([]);

    const drawingFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingFacade.activeDrawingScale$ = of(null);
    drawingFacade.isDigitalDrawing$ = of(true);

    const service: InstructionsService = TestBed.get(InstructionsService);

    const emits = [];
    service.showScaleInstructions$(true).subscribe(result => {
      emits.push(result);
    });

    expect(emits[0]).toBe(true);
  });

  it('should not show scale instructions when conditions false', () => {
    const takeoffFacade: TakeoffFacade = TestBed.get(TakeoffFacade);
    takeoffFacade.isTicksheetCollapsed$ = of(false);
    takeoffFacade.allTakeoff$ = of([]);

    const drawingFacade: DrawingsFacade = TestBed.get(DrawingsFacade);
    drawingFacade.activeDrawingScale$ = of(null);
    drawingFacade.isDigitalDrawing$ = of(false);

    const service: InstructionsService = TestBed.get(InstructionsService);

    const emits = [];
    service.showScaleInstructions$(true).subscribe(result => {
      emits.push(result);
    });

    expect(emits[0]).toBe(false);
  });
});
