import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxTooltipComponent } from 'devextreme-angular';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { StateService } from '../../../../application-services/state.service';
import { ScalesService } from '../../../../services/scales.service';
import { ScaleSelectComponent } from './scale-select.component';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { Subject } from 'rxjs';

describe('ScaleSelectComponent', () => {
  let component: ScaleSelectComponent;
  let fixture: ComponentFixture<ScaleSelectComponent>;

  let drawingsFacade: DrawingsFacade;
  let scalesService: ScalesService;
  let annotationsApi: AnnotationsApi;
  let stateService: StateService;
  let scaleChangeFailedSubject: Subject<void>;

  beforeEach(async () => {
    scaleChangeFailedSubject = new Subject<void>();

    drawingsFacade = MockService(DrawingsFacade, {
      allActiveDrawings: signal([]),
      scaleChangeFailed$: scaleChangeFailedSubject.asObservable()
    });
    scalesService = MockService(ScalesService, { scales: signal([]) });
    stateService = MockService(StateService, {
      updateEstimateItemsScale() {},
    });

    annotationsApi = MockService(AnnotationsApi, {
      updateAnnotationsScale() {},
    });

    await TestBed.configureTestingModule({
      declarations: [MockComponent(DxTooltipComponent)],

      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(NgSelectModule),
      ],

      providers: [
        { provide: DrawingsFacade, useFactory: () => drawingsFacade },
        { provide: StateService, useFactory: () => stateService },
        { provide: AnnotationsApi, useFactory: () => annotationsApi },
        { provide: ScalesService, useFactory: () => scalesService },
      ],
    }).compileComponents();
  });

  function createComponent(inputs: { drawingId?: string } = {}) {
    fixture = TestBed.createComponent(ScaleSelectComponent);
    component = fixture.componentInstance;
    if ('drawingId' in inputs) {
      fixture.componentRef.setInput('drawingId', inputs.drawingId);
    }
    fixture.detectChanges();
    return component;
  }

  describe('Component', () => {
    it('should create', () => {
      createComponent();
      expect(component).toBeTruthy();
    });

    it('should compute scale data source correctly', () => {
      drawingsFacade.allActiveDrawings = signal(<any>[
        { id: 'drawing1', hasAnnotations: true, scale: { scaleType: ScaleType.Metric } },
      ]);
      scalesService.scales = signal([{ id: 'scale1-id', scaleType: ScaleType.Metric } as Scale]);

      createComponent();
      expect(component.scalesDataSource().length).toBe(1);
      expect(component.scalesDataSource()[0].id).toBe('scale1-id');
    });

    it('should filter out NoScale from scales data source', () => {
      drawingsFacade.allActiveDrawings = signal(<any>[
        { id: 'drawing1', hasAnnotations: true, scale: { scaleType: ScaleType.Metric } },
      ]);

      scalesService.scales = signal([
        { id: 'scale1-id', scaleType: ScaleType.Metric },
        { id: 'scale2-id', scaleType: ScaleType.Imperial },
        { id: 'scale3-id', scaleType: ScaleType.Custom },
        { id: 'scale4-id', scaleType: ScaleType.Calibrated },
        { id: 'scale5-id', scaleType: ScaleType.NoScale },
      ] as Scale[]);

      createComponent({ drawingId: 'drawing1' });
      expect(component.scalesDataSource().length).toBe(4);
    });
  });

  describe('isDisabled', () => {
    it('should be disabled when drawing has no image path and no PNG path', () => {
      drawingsFacade.allActiveDrawings = signal([
        {
          id: 'drawing1',
          hasAnnotations: true,
          pngPath: null,
          imagePath: null,
          scale: { scaleType: ScaleType.Imperial },
        },
      ] as Drawing[]);

      createComponent({ drawingId: 'drawing1' });
      expect(component.isDisabled()).toBe(true);
    });

    it('should be disabled when drawing has no scale and has annotations (Not To Scale/Isometric)', () => {
      drawingsFacade.allActiveDrawings = signal([
        {
          id: 'drawing1',
          hasAnnotations: true,
          pngPath: null,
          imagePath: null,
          scale: { scaleType: ScaleType.NoScale },
        },
      ] as Drawing[]);

      createComponent({ drawingId: 'drawing1' });
      expect(component.isDisabled()).toBe(true);
    });

    it('should be enabled when drawing has PNG path and has scale', () => {
      drawingsFacade.allActiveDrawings = signal([
        {
          id: 'drawing1',
          hasAnnotations: false,
          pngPath: 'path/to/png',
          scale: { scaleType: ScaleType.Imperial },
        },
      ] as Drawing[]);

      createComponent({ drawingId: 'drawing1' });
      expect(component.isDisabled()).toBe(false);
    });
  });

  describe('onValueChanged', () => {
    it('should call scaleChange with correct arguments when new scale is not NoScale', () => {
      drawingsFacade.allActiveDrawings = signal([
        { id: 'drawing1', scale: { id: 'scale1-id', drawingLength: 2, screenLength: 10, drawingUoM: { isMetric: false } } },
      ] as Drawing[]);

      const sampleScales = [
        { id: 'scale1-id', scaleType: ScaleType.Imperial, drawingLength: 1, screenLength: 20, drawingUoM: { isMetric: false } },
        { id: 'scale2-id', scaleType: ScaleType.Imperial, drawingLength: 2, screenLength: 40, drawingUoM: { isMetric: false } },
      ] as Scale[];

      scalesService.scales = signal(sampleScales);

      jest.spyOn(drawingsFacade, 'scaleChange');

      createComponent({ drawingId: 'drawing1' });
      component.onValueChanged(sampleScales[1]);

      const expectedMultiplier = (2 / 40) / (2 / 10);
      expect(drawingsFacade.scaleChange).toHaveBeenCalledWith(
        sampleScales[1],
        { id: 'drawing1', scale: { id: 'scale1-id', drawingLength: 2, screenLength: 10, drawingUoM: { isMetric: false } } },
        expectedMultiplier
      );
    });

    it('should call scaleChange with NoScale and correct arguments', () => {
      drawingsFacade.allActiveDrawings = signal([{ id: 'drawing1', scale: { id: 'scale1-id', drawingLength: 1, screenLength: 10, scaleType: ScaleType.Metric, drawingUoM: { isMetric: true } } }] as Drawing[]);

      scalesService.scales = signal([
        { id: 'scale1-id', scaleType: ScaleType.Metric, drawingLength: 1, screenLength: 10, drawingUoM: { isMetric: true } },
        { id: 'scale2-id', scaleType: ScaleType.NoScale, drawingLength: 1, screenLength: 10, drawingUoM: { isMetric: true } },
      ] as Scale[]);

      jest.spyOn(drawingsFacade, 'scaleChange');

      createComponent({ drawingId: 'drawing1' });
      component.onValueChanged({ id: 'scale2-id', scaleType: ScaleType.NoScale, drawingLength: 1, screenLength: 10, drawingUoM: { isMetric: true } } as Scale);

      const expectedMultiplier = (1 / 10 * 2.54) / (1 / 10 * 2.54);
      expect(drawingsFacade.scaleChange).toHaveBeenCalledWith(
        { id: 'scale2-id', scaleType: ScaleType.NoScale, drawingLength: 1, screenLength: 10, drawingUoM: { isMetric: true } },
        { id: 'drawing1', scale: { id: 'scale1-id', drawingLength: 1, screenLength: 10, scaleType: ScaleType.Metric, drawingUoM: { isMetric: true } } },
        expectedMultiplier
      );
    });
  });

  describe('computed signals', () => {
    describe('drawing', () => {
      it('should find the correct drawing from allActiveDrawings based on drawingId', () => {
        const mockDrawings = [
          { id: 'drawing1', name: 'Drawing One' },
          { id: 'drawing2', name: 'Drawing Two' },
          { id: 'drawing3', name: 'Drawing Three' },
        ] as Drawing[];

        drawingsFacade.allActiveDrawings = signal(mockDrawings);

        createComponent({ drawingId: 'drawing2' });

        expect(component.drawing()).toBeDefined();
        expect(component.drawing().id).toBe('drawing2');
        expect(component.drawing().name).toBe('Drawing Two');
      });

      it('should return undefined if no drawing with the given id exists', () => {
        const mockDrawings = [
          { id: 'drawing1', name: 'Drawing One' },
          { id: 'drawing3', name: 'Drawing Three' },
        ] as Drawing[];

        drawingsFacade.allActiveDrawings = signal(mockDrawings);

        createComponent({ drawingId: 'drawing2' });

        expect(component.drawing()).toBeUndefined();
      });
    });

    describe('scaleId', () => {
      it('should return the scale id from the found drawing', () => {
        const mockDrawings = [
          { id: 'drawing1', scaleId: 'scale-A' },
          { id: 'drawing2', scaleId: 'scale-B' },
        ] as Drawing[];

        drawingsFacade.allActiveDrawings = signal(mockDrawings);

        createComponent({ drawingId: 'drawing2' });

        expect(component.scaleId()).toBe('scale-B');
      });

      it('should return undefined if drawing has no scale id', () => {
        const mockDrawings = [
          { id: 'drawing1', scaleId: undefined },
        ] as Drawing[];

        drawingsFacade.allActiveDrawings = signal(mockDrawings);

        createComponent({ drawingId: 'drawing1' });

        expect(component.scaleId()).toBeUndefined();
      });

      it('should return undefined if no drawing is found', () => {
        const mockDrawings = [
          { id: 'drawing1', scaleId: 'scale-A' },
        ] as Drawing[];

        drawingsFacade.allActiveDrawings = signal(mockDrawings);

        createComponent({ drawingId: 'drawing2' });

        expect(component.scaleId()).toBeUndefined();
      });
    });
  });

  describe('constructor', () => {
    it('should subscribe to scaleChangeFailed$ and call ngSelect.writeValue with current scaleId', () => {
      const mockDrawings = [
        { id: 'drawing1', scaleId: 'scale-A' },
      ] as Drawing[];

      drawingsFacade.allActiveDrawings = signal(mockDrawings);

      createComponent({ drawingId: 'drawing1' });

      jest.spyOn(component.ngSelect, 'writeValue');

      scaleChangeFailedSubject.next();

      expect(component.ngSelect.writeValue).toHaveBeenCalledWith('scale-A');
    });

    it('should handle undefined scaleId when scale change fails', () => {
      const mockDrawings = [
        { id: 'drawing1', scaleId: undefined },
      ] as Drawing[];

      drawingsFacade.allActiveDrawings = signal(mockDrawings);

      createComponent({ drawingId: 'drawing1' });

      jest.spyOn(component.ngSelect, 'writeValue');

      scaleChangeFailedSubject.next();

      expect(component.ngSelect.writeValue).toHaveBeenCalledWith(undefined);
    });
  });
});
