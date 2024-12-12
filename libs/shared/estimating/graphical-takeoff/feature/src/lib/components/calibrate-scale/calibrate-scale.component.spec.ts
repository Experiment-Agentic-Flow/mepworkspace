import { signal } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { ScaleType, UnitOfMeasure } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import {
  CanvasManager,
  PendingCalibration,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoConfig, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { MockModule, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { CalibrateScalePaneComponent } from './calibrate-scale.component';

describe('CalibrateDrawingPaneComponent', () => {
  let component: CalibrateScalePaneComponent;
  let canvasManager: CanvasManager;
  let drawingsApi: DrawingsApi;
  let estimatesApi: EstimatesApi;
  let translocoService: TranslocoService;
  let annotationsFacade: AnnotationsFacade;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let fixture: ComponentFixture<CalibrateScalePaneComponent>;

  beforeEach(async () => {
    canvasManager = MockService(CanvasManager, {});

    const drawing = {
      id: 'mockDrawingId1',
    } as Drawing;

    drawingsApi = MockService(DrawingsApi, {
      selectedDrawing$: new BehaviorSubject(drawing),
      saveCalibratedDrawingScale: jest.fn() as any,
      setScaleOnDrawing: jest.fn() as any,
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimate$: EMPTY,
    });

    translocoService = MockService(TranslocoService, {
      config: {
        reRenderOnLangChange: false,
      } as TranslocoConfig,
      langChanges$: EMPTY,
    });
    spyOnAllFunctions(translocoService);
    annotationsFacade = MockService(AnnotationsFacade, {});
    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      getPendingCalibration$: EMPTY,
      presentCalculatedScale: signal(undefined),
    });
    sharedGraphicalTakeoffFacade.pendingCalibration = signal({
      saveCallback: (detailScale) => {},
      cancelCallback: () => {},
    } as PendingCalibration);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
            reRenderOnLangChange: false,
          },
        }),
        MockModule(DxPopupModule),
      ],
      declarations: [CalibrateScalePaneComponent],
      providers: [
        FormBuilder,
        { provide: CanvasManager, useValue: canvasManager },
        { provide: DrawingsApi, useFactory: () => drawingsApi },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: TranslocoService, useValue: translocoService },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(CalibrateScalePaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('constructor', () => {
    it('should focus calibrate pane input after 5ms', fakeAsync(() => {
      const element = { focus: jest.fn() };
      jest.spyOn(document, 'getElementById').mockImplementation(((elementId) => {
        if (elementId === 'paneInput') {
          return element;
        }
        return null;
      }) as any);

      createComponent();
      expect(element.focus).not.toHaveBeenCalled();

      tick(5);
      expect(element.focus).toHaveBeenCalled();
    }));

    it('should set isSubmitDisabled to true if disableSubmit returns true', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'presentCalculatedScale').mockReturnValue(null);

      createComponent();

      expect(component.isSubmitDisabled).toBe(true);
    });

    [{ paneInput: 10000000000 }, { paneInput: 0.0001 }, { paneInput: 0 }, { paneInput: -1 }].forEach((value) => {
      it('should set isSubmitDisabled to true if disableSubmit is false and the input is not valid', () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'presentCalculatedScale').mockReturnValue(
          {} as {
            screenLength: number;
            screenUoM: UnitOfMeasure;
            drawingLength: number;
            drawingUoM: UnitOfMeasure;
            scaleType: ScaleType;
          }
        );

        createComponent();
        component.paneForm.setValue(value);
        fixture.detectChanges();

        expect(component.isSubmitDisabled).toBe(true);
      });
    });

    it('should set isSubmitDisabled to false if disableSubmit is false and the input is valid', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'presentCalculatedScale').mockReturnValue(
        {} as {
          screenLength: number;
          screenUoM: UnitOfMeasure;
          drawingLength: number;
          drawingUoM: UnitOfMeasure;
          scaleType: ScaleType;
        }
      );

      createComponent();
      component.paneForm.setValue({ paneInput: 123 });

      expect(component.isSubmitDisabled).toBe(false);
    });
  });

  describe('ngOnInit', () => {
    it('should set the currentScale when currentDrawingScale$ emits a value on ngOnInit', () => {
      drawingsApi.activeDrawingScale$ = of(<any>{ id: 'test-scale-1' });
      createComponent();
      expect(component.currentScale).toEqual({ id: 'test-scale-1' });
    });

    it('should set metric scale from the selected estimate on ngOnInit', () => {
      const estimate: Estimate = <any>{
        measurementSystem: MeasurementSystem.MetricScale,
      };

      estimatesApi.selectedEstimate$ = of(estimate);
      createComponent();
      component.ngOnInit();

      expect(component.knownLength.uom.isMetric).toEqual(true);
    });
  });

  describe('onInputChanged', () => {
    it('should call canvasManager.setCalibrateKnownLength with knownValue', () => {
      const event = { target: { value: 123 } };
      jest.spyOn(canvasManager, 'setCalibrateKnownLength').mockImplementation(() => {});

      createComponent();
      component.onInputChanged(event);

      expect(component.knownLength.value).toEqual(123);
      expect(canvasManager.setCalibrateKnownLength).toHaveBeenCalledWith(component.knownLength);
    });
  });

  describe('clearPaneInput', () => {
    it('should call paneForm.reset', () => {
      createComponent();
      const resetSpy = jest.spyOn(component.paneForm, 'reset');

      component.clearPaneInput();

      expect(resetSpy).toHaveBeenCalled();
    });
  });

  describe('Calibration', () => {
    let canvasElement: HTMLElement;
    beforeEach(() => {
      createComponent();
      canvasElement = document.createElement('canvas');
      jest.spyOn(canvasElement.classList, 'add').mockImplementation(() => {});
      jest.spyOn(canvasElement.classList, 'remove').mockImplementation(() => {});
      jest.spyOn(document, 'getElementsByClassName').mockImplementation(((classNames) => {
        return classNames === 'upper-canvas' ? [canvasElement] : null;
      }) as any);
    });

    describe('startCalibration()', () => {
      it('should set isCalibratePaneVisible to true', () => {
        component.isCalibratePaneVisible = false;
        component.startCalibration();
        expect(component.isCalibratePaneVisible).toBeTruthy();
      });

      it('should add css class to canvas element', () => {
        component.startCalibration();
        expect(canvasElement.classList.add).toHaveBeenCalledWith('canvas-calibrate');
      });

      it('should set pane title for drawing calibration if a drawing calibration is pending', () => {
        sharedGraphicalTakeoffFacade.getPendingCalibration$ = of({ drawingId: 'drawingId' } as PendingCalibration);

        createComponent();
        component.startCalibration();
        fixture.detectChanges();
        expect(translocoService.translate).toHaveBeenCalledWith(
          'sharedGraphicalTakeoffFeature.drawings.calibrate.title'
        );
      });

      it('should set pane title for workspace calibration if pending', () => {
        sharedGraphicalTakeoffFacade.getPendingCalibration$ = of({
          saveCallback: () => {},
          cancelCallback: () => {},
        } as PendingCalibration);

        createComponent();
        component.startCalibration();
        fixture.detectChanges();
        expect(translocoService.translate).toHaveBeenCalledWith(
          'sharedGraphicalTakeoffFeature.drawings.calibrate.titleWorkspace'
        );
      });
    });

    describe('onCalibrateComplete()', () => {
      it('should do nothing if calculatedScale is not set', () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'presentCalculatedScale').mockReturnValue(null);
        component.isCalibratePaneVisible = true;

        component.onCalibrateComplete();

        expect(component.isCalibratePaneVisible).toBeTruthy();
      });

      describe('if calculated scale is set', () => {
        beforeEach(() => {
          component.isCalibratePaneVisible = true;
          component.activeDrawing = {
            id: 'activeDrawingId',
            scaleId: 'originalScaleId',
          } as Drawing;
          jest.spyOn(sharedGraphicalTakeoffFacade, 'presentCalculatedScale').mockReturnValue({
            drawingUoM: { isMetric: true },
            screenLength: 3.56,
            drawingLength: 12.34,
          } as {
            screenLength: number;
            screenUoM: UnitOfMeasure;
            drawingLength: number;
            drawingUoM: UnitOfMeasure;
            scaleType: ScaleType;
          });

          jest.spyOn(component, 'calculateScaleMultiplierRatio').mockImplementation();
        });

        describe('applyCalculatedScaleToPendingWorkspace()', () => {
          beforeEach(() => {
            sharedGraphicalTakeoffFacade.getPendingCalibration$ = of({
              saveCallback: () => {},
              cancelCallback: () => {},
            } as PendingCalibration);
          });

          it('should set a metric detail scale and save', () => {
            const calibration = sharedGraphicalTakeoffFacade.pendingCalibration();
            const setPendingCalibrationSpy = jest.spyOn(sharedGraphicalTakeoffFacade, 'setPendingCalibration');
            jest.spyOn(sharedGraphicalTakeoffFacade, 'presentCalculatedScale').mockReturnValue({
              drawingLength: 12.34,
              drawingUoM: { isMetric: true },
              screenLength: 3.56,
            } as {
              screenLength: number;
              screenUoM: UnitOfMeasure;
              drawingLength: number;
              drawingUoM: UnitOfMeasure;
              scaleType: ScaleType;
            });
            let saveSpy: jest.SpyInstance;
            if ('saveCallback' in calibration) {
              saveSpy = jest.spyOn(calibration, 'saveCallback').mockImplementation();
            }

            createComponent().onCalibrateComplete();

            expect(saveSpy).toHaveBeenCalledWith(
              expect.objectContaining({
                drawingLength: 12.34,
                drawingUoM: { isMetric: true },
                screenLength: 3.56,
                name: '3.56cm = 12.34m',
                drawingId: 'mockDrawingId1',
              })
            );
            expect(setPendingCalibrationSpy).toHaveBeenCalledWith(undefined);
          });

          it('should set an imperial detail scale and save', () => {
            const calibration = sharedGraphicalTakeoffFacade.pendingCalibration();
            const setPendingCalibrationSpy = jest.spyOn(sharedGraphicalTakeoffFacade, 'setPendingCalibration');
            jest.spyOn(sharedGraphicalTakeoffFacade, 'presentCalculatedScale').mockReturnValue({
              drawingLength: 12.34,
              drawingUoM: { isMetric: false },
              screenLength: 3.56,
            } as {
              screenLength: number;
              screenUoM: UnitOfMeasure;
              drawingLength: number;
              drawingUoM: UnitOfMeasure;
              scaleType: ScaleType;
            });
            let saveSpy: jest.SpyInstance;
            if ('saveCallback' in calibration) {
              saveSpy = jest.spyOn(calibration, 'saveCallback').mockImplementation();
            }

            createComponent().onCalibrateComplete();

            expect(saveSpy).toHaveBeenCalledWith(
              expect.objectContaining({
                drawingLength: 12.34,
                drawingUoM: { isMetric: false },
                screenLength: 3.56,
                name: '1" = 12.34\'',
                drawingId: 'mockDrawingId1',
              })
            );
            expect(setPendingCalibrationSpy).toHaveBeenCalledWith(undefined);
          });
        });

        describe('applyCalculatedScaleToActiveDrawing()', () => {
          it('should call saveCalibratedDrawingScale, setScaleOnDrawing and updateAnnotationsForScaleChange with metric scale when isMetric is true', () => {
            drawingsApi.activeDrawingScale$ = of(<any>{ id: 'test-scale-1' });
            jest.spyOn(sharedGraphicalTakeoffFacade, 'pendingCalibration').mockReturnValue({
              drawingId: 'activeDrawingId',
            } as PendingCalibration);
            jest.spyOn(sharedGraphicalTakeoffFacade, 'presentCalculatedScale').mockReturnValue({
              drawingLength: 12.34,
              drawingUoM: { isMetric: true },
              screenLength: 3.56,
            } as {
              screenLength: number;
              screenUoM: UnitOfMeasure;
              drawingLength: number;
              drawingUoM: UnitOfMeasure;
              scaleType: ScaleType;
            });

            createComponent();
            const updateSpy = jest.spyOn(component, 'updateAnnotationsForScaleChange').mockReturnValue(null);
            component.onCalibrateComplete();

            expect(drawingsApi.saveCalibratedDrawingScale).toHaveBeenCalledWith(
              expect.objectContaining({
                name: '3.56cm = 12.34m',
              })
            );
            expect(updateSpy).toHaveBeenCalled();
            expect(drawingsApi.setScaleOnDrawing).toHaveBeenCalled();
          });

          it('should saveCalibratedDrawingScale, setScaleOnDrawing and updateAnnotationsForScaleChange with imperial scale', () => {
            drawingsApi.activeDrawingScale$ = of(<any>{ id: 'test-scale-1' });
            jest.spyOn(sharedGraphicalTakeoffFacade, 'pendingCalibration').mockReturnValue({
              drawingId: 'activeDrawingId',
            } as PendingCalibration);
            jest.spyOn(sharedGraphicalTakeoffFacade, 'presentCalculatedScale').mockReturnValue({
              drawingUoM: {
                isMetric: false,
              },
              drawingLength: 12.34,
            } as {
              screenLength: number;
              screenUoM: UnitOfMeasure;
              drawingLength: number;
              drawingUoM: UnitOfMeasure;
              scaleType: ScaleType;
            });

            createComponent();
            const updateSpy = jest.spyOn(annotationsFacade, 'updateAnnotationsScale');
            component.onCalibrateComplete();

            expect(drawingsApi.saveCalibratedDrawingScale).toHaveBeenCalledWith(
              expect.objectContaining({
                name: '1" = 12.34\'',
              })
            );
            expect(drawingsApi.setScaleOnDrawing).toHaveBeenCalled();
            expect(updateSpy).toHaveBeenCalled();
          });

          it('should not updateAnnotationsScale with a scale multiplier of 1', () => {
            drawingsApi.activeDrawingScale$ = of(<any>{ id: 'test-scale-1', scale: 1 });
            jest.spyOn(sharedGraphicalTakeoffFacade, 'pendingCalibration').mockReturnValue({
              drawingId: 'activeDrawingId',
            } as PendingCalibration);
            jest.spyOn(sharedGraphicalTakeoffFacade, 'presentCalculatedScale').mockReturnValue({
              drawingUoM: {
                isMetric: false,
              },
              drawingLength: 12.34,
              screenLength: 12.34,
            } as {
              screenLength: number;
              screenUoM: UnitOfMeasure;
              drawingLength: number;
              drawingUoM: UnitOfMeasure;
              scaleType: ScaleType;
            });

            createComponent();
            component.currentScale = {
              id: 'newScaleId',
              drawingId: 'drawingId',
              drawingUoM: {
                isMetric: false,
              },
              drawingLength: 12.34,
              screenLength: 12.34,
            };
            const updateSpy = jest.spyOn(annotationsFacade, 'updateAnnotationsScale');
            component.onCalibrateComplete();

            expect(drawingsApi.saveCalibratedDrawingScale).toHaveBeenCalledWith(
              expect.objectContaining({
                name: '1" = 12.34\'',
              })
            );
            expect(drawingsApi.setScaleOnDrawing).toHaveBeenCalled();
            expect(updateSpy).not.toHaveBeenCalled();
          });
        });

        describe('disableCalibrateScaleMode()', () => {
          it('should remove css class from canvas element', () => {
            createComponent().onCalibrateComplete();
            expect(canvasElement.classList.remove).toHaveBeenCalledWith('canvas-calibrate');
          });

          it('should set isCalibratePaneVisible to false', () => {
            createComponent().onCalibrateComplete();
            expect(component.isCalibratePaneVisible).toBeFalsy();
          });
        });
      });
    });

    describe('onCalibrateCancel', () => {
      beforeEach(() => {
        component.activeDrawing = {
          id: 'activeDrawingId',
          scaleId: 'originalScaleId',
        } as Drawing;
        component.isCalibratePaneVisible = true;
      });

      describe('if workspace is pending calibration', () => {
        it('should cancel the workspace', fakeAsync(() => {
          const calibration = sharedGraphicalTakeoffFacade.pendingCalibration();
          let cancelSpy: jest.Mock<() => void>;
          const setPendingCalibrationSpy = jest.spyOn(sharedGraphicalTakeoffFacade, 'setPendingCalibration');
          if ('cancelCallback' in calibration) {
            cancelSpy = jest.spyOn(calibration, 'cancelCallback') as jest.Mock;
          }

          component.onCalibrateCancel();

          flush();

          expect(cancelSpy).toHaveBeenCalled();
          expect(setPendingCalibrationSpy).toHaveBeenCalledWith(undefined);
        }));

        it('should NOT reopen the scales dropdown', fakeAsync(() => {
          createComponent;
          const openScaleSelectorSpy = jest.spyOn(component.scaleChangeCancelled, 'emit');

          component.onCalibrateCancel();
          flush();

          expect(openScaleSelectorSpy).not.toHaveBeenCalled();
        }));
      });

      it('if calibrating the active drawing, should emit scale change cancelled', fakeAsync(() => {
        const cleanupCalibrationSpy = jest.spyOn(canvasManager, 'cleanupCalibration');
        jest.spyOn(sharedGraphicalTakeoffFacade, 'pendingCalibration').mockReturnValue({
          drawingId: 'activeDrawingId',
        } as PendingCalibration);
        createComponent();
        const openScaleSelectorSpy = jest.spyOn(component.scaleChangeCancelled, 'emit');

        component.onCalibrateCancel();
        flush();

        expect(cleanupCalibrationSpy).toHaveBeenCalled();
        expect(openScaleSelectorSpy).toHaveBeenCalled();
      }));

      describe('disableCalibrateScaleMode()', () => {
        it('should remove css class from canvas element', () => {
          createComponent().onCalibrateCancel();
          expect(canvasElement.classList.remove).toHaveBeenCalledWith('canvas-calibrate');
        });

        it('should set isCalibratePaneVisible to false', () => {
          createComponent().onCalibrateCancel();
          expect(component.isCalibratePaneVisible).toBeFalsy();
        });
      });
    });
  });
});
