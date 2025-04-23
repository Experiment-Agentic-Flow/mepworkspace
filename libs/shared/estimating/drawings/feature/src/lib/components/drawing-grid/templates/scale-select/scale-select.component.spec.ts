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

describe('ScaleSelectComponent', () => {
  let component: ScaleSelectComponent;
  let fixture: ComponentFixture<ScaleSelectComponent>;

  let drawingsFacade: DrawingsFacade;
  let scalesService: ScalesService;
  let annotationsApi: AnnotationsApi;
  let stateService: StateService;

  beforeEach(async () => {
    drawingsFacade = MockService(DrawingsFacade, { allActiveDrawings: signal([]) });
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
    it('should edit drawing scale and update annotations when new scale is not NoScale', () => {
      drawingsFacade.allActiveDrawings = signal([
        { id: 'drawing1', scale: { id: 'scale1-id', drawingLength: 2, screenLength: 10 } },
      ] as Drawing[]);

      const sampleScales = [
        { id: 'scale1-id', scaleType: ScaleType.Imperial, drawingLength: 1, screenLength: 20 },
        { id: 'scale2-id', scaleType: ScaleType.Imperial, drawingLength: 2, screenLength: 40 },
      ] as Scale[];

      scalesService.scales = signal(sampleScales);

      jest.spyOn(drawingsFacade, 'editDrawingScale');
      jest.spyOn(annotationsApi, 'updateAnnotationsScale');

      createComponent({ drawingId: 'drawing1' });
      component.onValueChanged(sampleScales[1]);

      expect(drawingsFacade.editDrawingScale).toHaveBeenCalledWith('drawing1', sampleScales[1], 'scale1-id');
      expect(annotationsApi.updateAnnotationsScale).toHaveBeenCalledWith('drawing1', 0.25);
    });

    it('should not update annotations when new scale is NoScale', () => {
      drawingsFacade.allActiveDrawings = signal([{ id: 'drawing1', scale: { id: 'scale1-id' } }] as Drawing[]);

      scalesService.scales = signal([
        { id: 'scale1-id', scaleType: ScaleType.Metric },
        { id: 'scale2-id', scaleType: ScaleType.NoScale },
      ] as Scale[]);

      jest.spyOn(drawingsFacade, 'editDrawingScale');
      jest.spyOn(annotationsApi, 'updateAnnotationsScale');

      createComponent({ drawingId: 'drawing1' });
      component.onValueChanged({ id: 'scale2-id' } as Scale);

      expect(drawingsFacade.editDrawingScale).toHaveBeenCalledWith(
        'drawing1',
        { id: 'scale2-id', scaleType: ScaleType.NoScale } as Scale,
        'scale1-id'
      );
      expect(annotationsApi.updateAnnotationsScale).not.toHaveBeenCalled();
    });
  });
});
