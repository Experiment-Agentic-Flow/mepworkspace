import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { DxPopupModule } from 'devextreme-angular';
import { MockModule, MockService } from 'ng-mocks';

import { signal } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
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
  const formBuilder: FormBuilder = new FormBuilder();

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

  describe('ngOnInit', () => {
    it('should set isPrimaryButtonDisabled to true is isInputRequired is true and disablePrimaryButton is false', () => {
      createComponent();
      component.isInputRequired = true;
      component.isSubmitDisabled = false;
      component.disableSubmit = false;

      component.ngOnInit();

      expect(component.isSubmitDisabled).toBeTruthy();
    });

    it('should set isPrimaryButtonDisabled to true is isInputRequired is false and disablePrimaryButton is true', () => {
      createComponent();
      component.isInputRequired = false;
      component.disableSubmit = true;
      component.isSubmitDisabled = false;

      component.ngOnInit();

      expect(component.isSubmitDisabled).toBeTruthy();
    });

    it('should set isPrimaryButtonDisabled to true is isInputRequired is true and disablePrimaryButton is true', () => {
      createComponent();
      component.isInputRequired = true;
      component.disableSubmit = true;
      component.isSubmitDisabled = false;

      component.ngOnInit();

      expect(component.isSubmitDisabled).toBeTruthy();
    });

    it('should leave isPrimaryButtonDisabled as false is isInputRequired is false and disablePrimaryButton is false', () => {
      createComponent();
      component.isInputRequired = false;
      component.disableSubmit = false;
      component.isSubmitDisabled = false;

      component.ngOnInit();

      expect(component.isSubmitDisabled).toBeFalsy();
    });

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

  it('get paneInput should return undefined if paneInput does not exist', () => {
    createComponent();
    component.paneForm = formBuilder.group({});

    const paneInput = component.paneInput;

    expect(paneInput).toBeUndefined();
  });

  describe('onInputReset', () => {
    describe('if isInputRequired is true and disablePrimaryButton is false', () => {
      beforeEach(() => {
        createComponent();
        component.isInputRequired = true;
        component.disableSubmit = false;
        component.isSubmitDisabled = false;
      });

      it('onInputReset should set isPrimaryButtonDisabled to true if paneInputAsNumber is 0 and errors is truthy', () => {
        component.paneInputAsNumber = 0;
        component.paneInput.setErrors({});

        component.onInputReset();

        expect(component.isSubmitDisabled).toBeTruthy();
      });

      it('onInputReset should set isPrimaryButtonDisabled to false if paneInputAsNumber is 1 and errors is falsy', () => {
        component.paneInputAsNumber = 1;

        component.onInputReset();

        expect(component.isSubmitDisabled).toBeFalsy();
      });

      it('onInputReset should set isPrimaryButtonDisabled to true if paneInputAsNumber is 0 and errors is falsy', () => {
        component.paneInputAsNumber = 0;

        component.onInputReset();

        expect(component.isSubmitDisabled).toBeTruthy();
      });

      it('onInputReset should set isPrimaryButtonDisabled to true if paneInputAsNumber is 1 and errors is truthy', () => {
        component.paneInputAsNumber = 1;
        component.paneInput.setErrors({});

        component.onInputReset();

        expect(component.isSubmitDisabled).toBeTruthy();
      });
    });

    it('onInputReset should leave isPrimaryButtonDisabled as false if isInputRequired is false, paneInputAsNumber is 0 and errors is falsy', () => {
      createComponent();
      component.paneInputAsNumber = 1;
      component.isInputRequired = false;
      component.isSubmitDisabled = false;

      component.onInputReset();

      expect(component.isSubmitDisabled).toBeFalsy();
    });
  });

  describe('onInputChanged', () => {
    describe('if isInputRequired is true and disablePrimaryButton is false', () => {
      beforeEach(() => {
        createComponent();
        component.isInputRequired = true;
        component.disableSubmit = false;
        component.isSubmitDisabled = false;
      });

      it('onInputChanged should set isPrimaryButtonDisabled to true if event length is 0 and valid is true', () => {
        const event = { target: { value: { length: 0 }, validity: { valid: true } } };

        component.onInputChanged(event);

        expect(component.isSubmitDisabled).toBeTruthy();
      });

      it('onInputChanged should set isPrimaryButtonDisabled to false if event length is not 0 and valid is true', () => {
        const event = { target: { value: { length: 1 }, validity: { valid: true } } };

        component.onInputChanged(event);

        expect(component.isSubmitDisabled).toBeFalsy();
      });

      it('onInputChanged should set isPrimaryButtonDisabled to true if event length is 0 and valid is false', () => {
        const event = { target: { value: { length: 0 }, validity: { valid: false } } };

        component.onInputChanged(event);

        expect(component.isSubmitDisabled).toBeTruthy();
      });

      it('onInputChanged should set isPrimaryButtonDisabled to true if event length is not 0 and valid is false', () => {
        const event = { target: { value: { length: 1 }, validity: { valid: false } } };

        component.onInputChanged(event);

        expect(component.isSubmitDisabled).toBeTruthy();
      });
    });

    it('onInputChanged should leave isPrimaryButtonDisabled as false if isInputRequired is false and valid is true', () => {
      createComponent();
      const event = { target: { validity: { valid: true } } };
      component.isInputRequired = false;
      component.isSubmitDisabled = false;

      component.onInputChanged(event);

      expect(component.isSubmitDisabled).toBeFalsy();
    });
  });

  describe('clearPaneInput', () => {
    it('should call paneForm.reset', () => {
      createComponent();
      const resetSpy = jest.spyOn(component.paneForm, 'reset');
      jest.spyOn(component.inputChanged, 'emit').mockImplementation(() => {});
      jest.spyOn(component, 'onInputReset').mockImplementation(() => {});

      component.clearPaneInput();

      expect(resetSpy).toHaveBeenCalled();
    });

    it('should call inputChanged.emit', () => {
      createComponent();
      jest.spyOn(component.paneForm, 'reset').mockImplementation(() => {});
      const emitSpy = jest.spyOn(component.inputChanged, 'emit');
      jest.spyOn(component, 'onInputReset').mockImplementation(() => {});

      component.clearPaneInput();

      expect(emitSpy).toHaveBeenCalled();
    });

    it('should call onInputReset', () => {
      createComponent();
      jest.spyOn(component.paneForm, 'reset').mockImplementation(() => {});
      jest.spyOn(component.inputChanged, 'emit').mockImplementation(() => {});
      const inputResetSpy = jest.spyOn(component, 'onInputReset');

      component.clearPaneInput();

      expect(inputResetSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnChanges', () => {
    it('should set isSubmitDisabled if isInputRequired is true and disableSubmit is false', () => {
      createComponent();
      component.isInputRequired = true;
      component.disableSubmit = false;
      component.isSubmitDisabled = false;

      component.ngOnChanges({});

      expect(component.isSubmitDisabled).toBe(true);
    });

    it('should not set isSubmitDisabled if isInputRequired is false and disableSubmit is false', () => {
      createComponent();
      component.isInputRequired = false;
      component.disableSubmit = false;
      component.isSubmitDisabled = false;

      component.ngOnChanges({});

      expect(component.isSubmitDisabled).toBe(false);
    });

    it('should set isSubmitDisabled if isInputRequired is true and disableSubmit is false and there are errors', () => {
      createComponent();
      component.isInputRequired = true;
      component.disableSubmit = false;
      component.isSubmitDisabled = false;
      component.paneInput.setValue(1);
      component.paneInput.setErrors({});

      component.ngOnChanges({});

      expect(component.isSubmitDisabled).toBe(true);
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
        component.calculatedScale = null;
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

          component.calculatedScale = {
            drawingUoM: { isMetric: true },
            screenLength: 3.56,
            drawingLength: 12.34,
          };

          jest.spyOn(component, 'calculateScaleMultiplierRatio').mockImplementation();
        });

        describe('applyCalculatedScaleToPendingWorkspace()', () => {
          beforeEach(() => {
            sharedGraphicalTakeoffFacade.getPendingCalibration$ = of({
              saveCallback: () => {},
              cancelCallback: () => {},
            } as PendingCalibration);
            createComponent;
          });

          it('should set a metric detail scale and save', fakeAsync(() => {
            component.calculatedScale.drawingUoM.isMetric = true;
            const calibration = sharedGraphicalTakeoffFacade.pendingCalibration();
            const detailScale = {
              drawingId: 'activeDrawingId',
              drawingLength: 12.34,
              drawingUoM: { isMetric: true },
              id: 'new-guid',
              name: '3.56cm = 12.34m',
              screenLength: 3.56,
            };
            const setPendingCalibrationSpy = jest.spyOn(sharedGraphicalTakeoffFacade, 'setPendingCalibration');
            component.calculatedScale = detailScale;
            let saveSpy: jest.Mock<(detailScale) => void>;
            if ('saveCallback' in calibration) {
              saveSpy = jest.spyOn(calibration, 'saveCallback') as jest.Mock;
            }

            component.onCalibrateComplete();

            expect(saveSpy).toHaveBeenCalledWith(detailScale);
            expect(setPendingCalibrationSpy).toHaveBeenCalledWith(undefined);
          }));

          it('should set an imperial detail scale and save', fakeAsync(() => {
            component.calculatedScale.drawingUoM.isMetric = false;
            const calibration = sharedGraphicalTakeoffFacade.pendingCalibration();
            const detailScale = {
              drawingId: 'activeDrawingId',
              drawingLength: 12.34,
              drawingUoM: { isMetric: false },
              id: 'new-guid',
              name: `1" = 12.34'`,
              screenLength: 3.56,
            };
            const setPendingCalibrationSpy = jest.spyOn(sharedGraphicalTakeoffFacade, 'setPendingCalibration');
            component.calculatedScale = detailScale;
            let saveSpy: jest.Mock<(detailScale) => void>;
            if ('saveCallback' in calibration) {
              saveSpy = jest.spyOn(calibration, 'saveCallback') as jest.Mock;
            }

            component.onCalibrateComplete();

            expect(saveSpy).toHaveBeenCalledWith(detailScale);
            expect(setPendingCalibrationSpy).toHaveBeenCalledWith(undefined);
          }));
        });

        describe('applyCalculatedScaleToActiveDrawing()', () => {
          it('should call saveCalibratedDrawingScale, setScaleOnDrawing and updateAnnotationsForScaleChange with metric scale when isMetric is true', fakeAsync(() => {
            drawingsApi.activeDrawingScale$ = of(<any>{ id: 'test-scale-1' });
            jest.spyOn(sharedGraphicalTakeoffFacade, 'pendingCalibration').mockReturnValue({
              drawingId: 'activeDrawingId',
            } as PendingCalibration);
            createComponent();
            const updateSpy = jest.spyOn(component, 'updateAnnotationsForScaleChange').mockReturnValue(null);
            component.calculatedScale = {
              drawingId: 'activeDrawingId',
              drawingLength: 12.34,
              drawingUoM: { isMetric: true },
              id: 'new-guid',
              name: '3.56cm = 12.34m',
              screenLength: 3.56,
            };

            component.onCalibrateComplete();

            expect(drawingsApi.saveCalibratedDrawingScale).toHaveBeenCalledWith(
              expect.objectContaining({
                name: '3.56cm = 12.34m',
              })
            );

            expect(updateSpy).toHaveBeenCalled();
            expect(drawingsApi.setScaleOnDrawing).toHaveBeenCalled();
          }));

          it('should saveCalibratedDrawingScale, setScaleOnDrawing and updateAnnotationsForScaleChange with imperial scale', () => {
            drawingsApi.activeDrawingScale$ = of(<any>{ id: 'test-scale-1' });
            jest.spyOn(sharedGraphicalTakeoffFacade, 'pendingCalibration').mockReturnValue({
              drawingId: 'activeDrawingId',
            } as PendingCalibration);
            createComponent();
            component.calculatedScale = {
              id: 'newScaleId',
              drawingId: 'drawingId',
              drawingUoM: {
                isMetric: false,
              },
              drawingLength: 12.34,
            };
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
            createComponent();
            const scale = {
              id: 'newScaleId',
              drawingId: 'drawingId',
              drawingUoM: {
                isMetric: false,
              },
              drawingLength: 12.34,
              screenLength: 12.34,
            };
            component.calculatedScale = scale;
            component.currentScale = scale;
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
            component.onCalibrateComplete();
            expect(canvasElement.classList.remove).toHaveBeenCalledWith('canvas-calibrate');
          });

          it('should set isCalibratePaneVisible to false', () => {
            component.onCalibrateComplete();
            expect(component.isCalibratePaneVisible).toBeFalsy();
          });

          it('should reset calculatedScale', () => {
            component.onCalibrateComplete();
            expect(component.calculatedScale).toBeFalsy();
          });
        });
      });
    });

    describe('onCalibrateInputChanged()', () => {
      it('should call canvasManager.setCalibrateKnownLength with knownValue', () => {
        createComponent();
        jest.spyOn(canvasManager, 'setCalibrateKnownLength').mockImplementation(() => {});

        component.onCalibrateInputChanged(123);

        expect(component.knownLength.value).toEqual(123);
        expect(canvasManager.setCalibrateKnownLength).toHaveBeenCalledWith(component.knownLength);
      });
    });

    describe('onCalibrateCancel', () => {
      beforeEach(() => {
        component.activeDrawing = {
          id: 'activeDrawingId',
          scaleId: 'originalScaleId',
        } as Drawing;
        component.calculatedScale = {
          id: 'newScaleId',
          drawingId: 'drawingId',
          drawingUoM: {
            isMetric: true,
          },
          screenLength: 10,
          drawingLength: 1,
        };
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
          component.onCalibrateCancel();
          expect(canvasElement.classList.remove).toHaveBeenCalledWith('canvas-calibrate');
        });

        it('should set isCalibratePaneVisible to false', () => {
          component.onCalibrateCancel();
          expect(component.isCalibratePaneVisible).toBeFalsy();
        });

        it('should reset calculatedScale', () => {
          component.onCalibrateCancel();
          expect(component.calculatedScale).toBeFalsy();
        });
      });
    });
  });
});
