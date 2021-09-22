import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { TakeoffOptionsComponent } from './takeoff-options.component';
import { DrawingsNavigationService } from '../../application-services/drawings-navigation.service';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { StateService } from '../../application-services/state.service';

describe('TakeoffOptionsComponent', () => {
  let component: TakeoffOptionsComponent;
  let fixture: ComponentFixture<TakeoffOptionsComponent>;

  const drawingsFacadeStub = <any>{
    allDrawings$: of(),
    convertingDrawings$: of()
  };

  const drawingsNavigationServiceStub = <any>{
    menuEstimateSetupItems$: of([]),
    menuItems$: of([])
  };

  const stateServiceStub = {
    featureScheduleItems$: of({})
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TakeoffOptionsComponent],
      imports: [HttpClientTestingModule, TranslocoTestingModule],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: DrawingsFacade, useFactory: () => drawingsFacadeStub
        },
        {
          provide: DrawingsNavigationService, useFactory: () => drawingsNavigationServiceStub
        }
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffOptionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('drawings$', () => {
    it('should provide an observable that contains a list of drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-id-1', isConverting: false, isDigitalDrawing: true }]);
      drawingsFacade.convertingDrawings$ = <any>(
        of([{ id: 'drawing-id-2', isConverting: true, isDigitalDrawing: true }])
      );

      const fixture = TestBed.createComponent(TakeoffOptionsComponent);
      fixture.detectChanges();

      const emissions = [];
      fixture.componentInstance.drawings$.subscribe(v => emissions.push(v));

      expect(emissions).toEqual([
        [
          { id: 'drawing-id-1', isConverting: false, isDigitalDrawing: true },
          { id: 'drawing-id-2', isConverting: true, isDigitalDrawing: true }
        ]
      ]);
    });

    it('should filter out non physical drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>(
        of([
          { id: 'drawing-id-1', isConverting: false, isDigitalDrawing: true },
          { id: 'drawing-id-3', isConverting: false, isDigitalDrawing: false }
        ])
      );
      drawingsFacade.convertingDrawings$ = <any>(
        of([{ id: 'drawing-id-2', isConverting: true, isDigitalDrawing: true }])
      );

      const fixture = TestBed.createComponent(TakeoffOptionsComponent);
      fixture.detectChanges();

      const emissions = [];
      fixture.componentInstance.drawings$.subscribe(v => emissions.push(v));

      expect(emissions).toEqual([
        [
          { id: 'drawing-id-1', isConverting: false, isDigitalDrawing: true },
          { id: 'drawing-id-2', isConverting: true, isDigitalDrawing: true }
        ]
      ]);
    });

    it('should always provide the same drawings observable', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([]);
      drawingsFacade.convertingDrawings$ = <any>of([]);

      const fixture = TestBed.createComponent(TakeoffOptionsComponent);
      fixture.detectChanges();

      const drawingsA = fixture.componentInstance.drawings$;
      const drawingsB = fixture.componentInstance.drawings$;

      expect(drawingsA === drawingsB).toBeTruthy();
    });
  });

  describe('showContinueWithoutDrawings$', () => {
    it('should return true if there are no drawings loaded', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([]);
      drawingsFacade.convertingDrawings$ = <any>of([]);

      const fixture = TestBed.createComponent(TakeoffOptionsComponent);
      fixture.detectChanges();

      const emissions = [];
      fixture.componentInstance.showContinueWithoutDrawings$.subscribe(v => emissions.push(v));
      expect(emissions).toEqual([true]);
    });

    it('should return false if there are drawings loaded', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ isDigitalDrawing: true }]);
      drawingsFacade.convertingDrawings$ = <any>of([]);

      const fixture = TestBed.createComponent(TakeoffOptionsComponent);
      fixture.detectChanges();

      const emissions = [];
      fixture.componentInstance.showContinueWithoutDrawings$.subscribe(v => emissions.push(v));
      expect(emissions).toEqual([false]);
    });
  });

});
