import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { PNG_CONVERSION_DPI, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { PdfLoader, RenderViewport } from '@hcworkspace/shared/utilities/pdf';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import Config from '../config/config';
import { FabricPdfRenderer } from '../pdf/fabric-pdf-renderer';
import { RequestUtils } from '../utils/request-utils';
import { CanvasBackgroundManager } from './canvas-background.manager';

describe('CanvasBackgroundManager', () => {
  let canvasBackgroundManager: CanvasBackgroundManager;
  let pdfLoader: PdfLoader;
  let fabricPdfRenderer: FabricPdfRenderer;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  beforeEach(() => {
    pdfLoader = MockService(PdfLoader, {
      isSupported: true,
    });
    spyOnAllFunctions(pdfLoader);

    fabricPdfRenderer = MockService(FabricPdfRenderer);
    spyOnAllFunctions(fabricPdfRenderer);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade);
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
    spyOn(ActiveCanvas, 'applyBackgroundImageOptions');
    spyOn(ActiveCanvas, 'applyImageOptions');
    spyOn(ActiveCanvas, 'addImageToBackgroundCanvas');
    spyOn(ActiveCanvas, 'removeObjectsFromBackgroundCanvas');
    spyOn(ActiveCanvas, 'requestRenderAll');
    spyOn(ActiveCanvas, 'setBackgroundImageAsync').and.callFake((imageOrUrl, options) => {
      if (typeof imageOrUrl === 'string') {
        const img = { name: imageOrUrl, ...options } as any as fabric.Image;
        return Promise.resolve(img);
      } else {
        return Promise.resolve(imageOrUrl);
      }
    });

    canvasBackgroundManager = TestBed.configureTestingModule({
      providers: [
        { provide: PdfLoader, useValue: pdfLoader },
        { provide: FabricPdfRenderer, useValue: fabricPdfRenderer },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        // using actual implementation of RequestUtils
      ],
    }).inject(CanvasBackgroundManager);
  });

  describe('loadBackground', () => {
    describe('if background source defines PDF path', () => {
      describe('if client can load PDFs', () => {
        describe('loadPdfV1', () => {
          let pdfImage: fabric.Image;

          beforeEach(() => {
            (fabricPdfRenderer.renderPdfV1 as jasmine.Spy).and.callFake((path, dpi, pageNumber) => {
              pdfImage = { name: `${path}_${dpi}_${pageNumber}`, setCoords: () => {} } as fabric.Image;
              return Promise.resolve(pdfImage);
            });
          });

          it('should render PNG and add PDF as fabric object on top', fakeAsync(async () => {
            canvasBackgroundManager.preferredRenderingMode$ = of('pdf');

            const loaded = await canvasBackgroundManager.loadBackground({
              pngPath: 'test-png-path',
              pdfPath: 'test-pdf-path',
              rotation: 1,
            });

            expect(sharedGraphicalTakeoffFacade.setDpi).toHaveBeenCalledWith(PNG_CONVERSION_DPI);
            expect(loaded).toBe(true);

            // it should render png
            expect(ActiveCanvas.setBackgroundImageAsync).toHaveBeenCalledWith('test-png-path', {
              crossOrigin: 'anonymous',
            });
            expect(ActiveCanvas.applyImageOptions).toHaveBeenCalledWith(
              { name: 'test-png-path', crossOrigin: 'anonymous' } as fabric.Image,
              undefined,
              1
            );

            // it should load and render pdf because it is preferred
            expect(pdfImage.name).toEqual('test-pdf-path_150_undefined');
            expect(ActiveCanvas.addImageToBackgroundCanvas).toHaveBeenCalledWith(pdfImage);
          }));

          it('should render PNG and load PDF, but NOT render pdf if NOT preferred', fakeAsync(async () => {
            canvasBackgroundManager.preferredRenderingMode$ = of('default');

            const loaded = await canvasBackgroundManager.loadBackground({
              pngPath: 'test-png-path',
              pdfPath: 'test-pdf-path',
              rotation: 1,
            });

            expect(sharedGraphicalTakeoffFacade.setDpi).toHaveBeenCalledWith(PNG_CONVERSION_DPI);
            expect(loaded).toBe(true);

            // it should render png
            expect(ActiveCanvas.setBackgroundImageAsync).toHaveBeenCalledWith('test-png-path', {
              crossOrigin: 'anonymous',
            });
            expect(ActiveCanvas.applyImageOptions).toHaveBeenCalledWith(
              { name: 'test-png-path', crossOrigin: 'anonymous' } as fabric.Image,
              undefined,
              1
            );

            tick();

            // it should load pdf
            expect(pdfImage.name).toEqual('test-pdf-path_150_undefined');
            // but it should NOT render pdf because png is preferred
            expect(ActiveCanvas.setBackgroundImageAsync).not.toHaveBeenCalledWith('test-png-path', undefined);
          }));

          it('should do nothing and return false for a subsequent request with an identical background source', fakeAsync(async () => {
            canvasBackgroundManager.preferredRenderingMode$ = of('pdf');

            const loaded1 = await canvasBackgroundManager.loadBackground({
              pngPath: 'test-png-path',
              pdfPath: 'test-pdf-path',
              rotation: 0,
              transformMatrix: { a: 1, b: 2, c: 3, d: 5, tx: 6, ty: 7 },
            });

            expect(loaded1).toBe(true);
            tick();
            (ActiveCanvas.setBackgroundImageAsync as jasmine.Spy).calls.reset();
            (ActiveCanvas.applyImageOptions as jasmine.Spy).calls.reset();
            (fabricPdfRenderer.renderPdfV1 as jasmine.Spy).calls.reset();

            const loaded2 = await canvasBackgroundManager.loadBackground({
              pngPath: 'test-png-path',
              pdfPath: 'test-pdf-path',
              rotation: 0,
              transformMatrix: { a: 1, b: 2, c: 3, d: 5, tx: 6, ty: 7 },
            });

            expect(loaded2).toBe(false);
            tick();
            expect(ActiveCanvas.setBackgroundImageAsync).not.toHaveBeenCalled();
            expect(ActiveCanvas.applyImageOptions).not.toHaveBeenCalled();
            expect(fabricPdfRenderer.renderPdfV1).not.toHaveBeenCalled();
          }));

          it('should wait for render promises to complete with an identical background source', fakeAsync(async () => {
            canvasBackgroundManager.preferredRenderingMode$ = of('pdf');

            const backGroundSource = {
              pngPath: 'test-png-path',
              pdfPath: 'test-pdf-path',
              rotation: 0,
              transformMatrix: { a: 1, b: 2, c: 3, d: 5, tx: 6, ty: 7 },
            };

            const loaded1 = await canvasBackgroundManager.loadBackground(backGroundSource);
            expect(loaded1).toBe(true);

            const deferred1 = defer<void>();

            const requestUtils = TestBed.inject(RequestUtils);
            spyOn(requestUtils, 'waitHonorMostRecent').and.returnValue(deferred1.promise);

            let backgroundResolved = false;
            canvasBackgroundManager.loadBackground(backGroundSource).then(() => {
              backgroundResolved = true;
            });

            tick();

            expect(requestUtils.waitHonorMostRecent).toHaveBeenCalledWith('CanvasBackgroundManager.render.default');
            expect(backgroundResolved).toBe(false);

            deferred1.resolve();
            tick();

            expect(backgroundResolved).toBe(true);
          }));

          it('should return false if a subsequent request loaded a different source while PNG was rendering', fakeAsync(async () => {
            canvasBackgroundManager.preferredRenderingMode$ = of('pdf');

            const loaded1Promise = canvasBackgroundManager.loadBackground({
              pngPath: 'test-png-path1',
              pdfPath: 'test-pdf-path1',
              rotation: 1,
            });
            const loaded2Promise = canvasBackgroundManager.loadBackground({
              pngPath: 'test-png-path2',
              pdfPath: 'test-pdf-path2',
              rotation: 1,
            });

            const loaded1 = await loaded1Promise;
            const loaded2 = await loaded2Promise;

            expect(loaded1).toBe(false);
            expect(loaded2).toBe(true);

            tick();

            expect(ActiveCanvas.setBackgroundImageAsync).toHaveBeenCalledWith('test-png-path2', {
              crossOrigin: 'anonymous',
            });
            expect(ActiveCanvas.addImageToBackgroundCanvas).toHaveBeenCalledWith(
              jasmine.objectContaining({
                name: 'test-pdf-path2_150_undefined',
              } as fabric.Image)
            );
            expect(ActiveCanvas.addImageToBackgroundCanvas).not.toHaveBeenCalledWith({
              name: 'test-pdf-path1_150_undefined',
            } as fabric.Image);
          }));

          it('should only ever apply PDF image transformation and rotation once', fakeAsync(async () => {
            const preferredRenderingMode$ = new BehaviorSubject<'pdf' | 'default'>('pdf');
            canvasBackgroundManager.preferredRenderingMode$ = preferredRenderingMode$;
            (ActiveCanvas.applyImageOptions as jasmine.Spy).and.callFake(
              (img: fabric.Image, transformMatrix: TransformMatrix, angle) => {
                // simulate how applyImageOptions may apply values in addition to existing ones;
                // which is an issue for pdf renderings, where image is reused and they already
                // have a set scale

                img.scaleX = (img.scaleX || 1) * transformMatrix.a;
                img.skewY = (img.skewY || 1) * transformMatrix.b;
                img.skewX = (img.skewX || 1) * transformMatrix.c;
                img.scaleY = (img.scaleY || 1) * transformMatrix.d;
                img.left = (img.left || 0) + transformMatrix.tx;
                img.top = (img.top || 0) + transformMatrix.ty;

                img.angle = (img.angle || 0) + angle;
              }
            );

            const loaded = await canvasBackgroundManager.loadBackground({
              pngPath: 'test-png-path',
              pdfPath: 'test-pdf-path',
              transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
              rotation: 10,
            });

            expect(sharedGraphicalTakeoffFacade.setDpi).toHaveBeenCalledWith(PNG_CONVERSION_DPI);
            expect(loaded).toBe(true);
            tick(50);

            // it should load and render pdf because it is preferred
            expect(pdfImage.name).toEqual('test-pdf-path_150_undefined');
            expect(ActiveCanvas.addImageToBackgroundCanvas).toHaveBeenCalledWith(pdfImage);
            expect(pdfImage.scaleX).toBe(1);
            expect(pdfImage.skewY).toBe(2);
            expect(pdfImage.skewX).toBe(3);
            expect(pdfImage.scaleY).toBe(4);
            expect(pdfImage.left).toBe(5);
            expect(pdfImage.top).toBe(6);
            expect(pdfImage.angle).toEqual(10);

            // switching to default (png) and back to pdf again to test how it reapplies
            {
              preferredRenderingMode$.next('default');
              tick(50);

              (ActiveCanvas.addImageToBackgroundCanvas as jasmine.Spy).calls.reset();

              preferredRenderingMode$.next('pdf');
              tick(50);
            }

            // rotation/transform values should be the same even after reapplying pdf
            expect(ActiveCanvas.addImageToBackgroundCanvas).toHaveBeenCalledWith(pdfImage);
            expect(pdfImage.scaleX).toBe(1);
            expect(pdfImage.skewY).toBe(2);
            expect(pdfImage.skewX).toBe(3);
            expect(pdfImage.scaleY).toBe(4);
            expect(pdfImage.left).toBe(5);
            expect(pdfImage.top).toBe(6);
            expect(pdfImage.angle).toEqual(10);
          }));

          it('should call afterImageLoadedCallback when images are loaded and when set observable emits', fakeAsync(async () => {
            const preferredRenderingMode$ = new BehaviorSubject<'default' | 'pdf'>('pdf');
            canvasBackgroundManager.preferredRenderingMode$ = preferredRenderingMode$;

            const callback1 = jasmine.createSpy('callback1');
            const callback2 = jasmine.createSpy('callback2');
            const afterImageLoadedCallback$ = new BehaviorSubject<(img: fabric.Image) => void>(callback1);
            canvasBackgroundManager.afterDefaultImageLoadedCallback$ = afterImageLoadedCallback$;

            (ActiveCanvas.setBackgroundImageAsync as jasmine.Spy).and.callFake((imgOrUrl) => {
              ActiveCanvas.backgroundCanvas.backgroundImage =
                typeof imgOrUrl === 'string' ? ({ name: imgOrUrl } as fabric.Image) : imgOrUrl;
            });

            await canvasBackgroundManager.loadBackground({
              pngPath: 'test-png-path',
              pdfPath: 'test-pdf-path',
              rotation: 0,
            });
            tick(50);

            expect(callback1).toHaveBeenCalledTimes(1);
            expect(callback1).toHaveBeenCalledWith({ name: 'test-png-path' });
            expect(callback2).not.toHaveBeenCalled();
            expect(ActiveCanvas.backgroundCanvas.requestRenderAll).toHaveBeenCalled();
            callback1.calls.reset();

            preferredRenderingMode$.next('default');
            afterImageLoadedCallback$.next(callback2);
            tick(50);

            expect(callback1).not.toHaveBeenCalled();
            expect(callback2).toHaveBeenCalledTimes(1);
            expect(callback2).toHaveBeenCalledWith({ name: 'test-png-path' });
            expect(ActiveCanvas.backgroundCanvas.requestRenderAll).toHaveBeenCalled();
          }));

          it('should call removeObjectsFromCanvas when the preferred rendering mode is switched from pdf to default', fakeAsync(async () => {
            const preferredRenderingMode$ = new BehaviorSubject<'default' | 'pdf'>('pdf');
            canvasBackgroundManager.preferredRenderingMode$ = preferredRenderingMode$;

            await canvasBackgroundManager.loadBackground({
              pngPath: 'test-png-path',
              pdfPath: 'test-pdf-path',
              rotation: 1,
            });
            tick(50);

            preferredRenderingMode$.next('default');
            tick(50);

            expect(ActiveCanvas.removeObjectsFromBackgroundCanvas).toHaveBeenCalled();
          }));

          it('should call removeObjectsFromCanvas when the preferred rendering mode is switched from pdf to pdf', fakeAsync(async () => {
            const preferredRenderingMode$ = new BehaviorSubject<'default' | 'pdf'>('pdf');
            canvasBackgroundManager.preferredRenderingMode$ = preferredRenderingMode$;

            await canvasBackgroundManager.loadBackground({
              pngPath: 'test-png-path',
              pdfPath: 'test-pdf-path',
              rotation: 1,
            });
            tick(50);

            preferredRenderingMode$.next('pdf');
            tick(50);

            expect(ActiveCanvas.removeObjectsFromBackgroundCanvas).toHaveBeenCalled();
          }));
        });

        describe('loadPdfV2', () => {
          let pdfImage: fabric.Image;

          beforeEach(() => {
            let setCoordsSpy = jasmine.createSpy('setCoordsSpy');
            (fabricPdfRenderer.renderPdfV2 as jasmine.Spy).and.callFake(
              (path, dpi, targetViewport, offset, pageNumber) => {
                pdfImage = { name: `${path}_${dpi}_${pageNumber}`, setCoords: setCoordsSpy as any } as fabric.Image;
                return Promise.resolve(pdfImage);
              }
            );
          });

          it('should render the PDF again based on viewport if the viewport changes', fakeAsync(async () => {
            canvasBackgroundManager.preferredRenderingMode$ = of('pdf');

            const viewport$ = new BehaviorSubject<RenderViewport>({
              height: 300,
              scale: 4,
              width: 150,
              left: 9,
              top: -5,
              origin: 'center',
              xOrientation: 'right-to-left',
              yOrientation: 'bottom-to-top',
            });
            canvasBackgroundManager.viewport$ = viewport$;

            const loaded = await canvasBackgroundManager.loadBackground({
              pngPath: 'test-png-path',
              pdfPath: 'test-pdf-path',
              rotation: 0,
              transformMatrix: undefined,
            });

            expect(loaded).toBe(true);
            tick(50);
            (ActiveCanvas.setBackgroundImageAsync as jasmine.Spy).calls.reset();
            (ActiveCanvas.applyImageOptions as jasmine.Spy).calls.reset();
            (fabricPdfRenderer.renderPdfV2 as jasmine.Spy).calls.reset();

            viewport$.next({
              height: 600,
              scale: 4,
              width: 300,
              left: 9,
              top: -5,
              origin: 'center',
              xOrientation: 'right-to-left',
              yOrientation: 'bottom-to-top',
            });

            tick(50);
            expect(ActiveCanvas.setBackgroundImageAsync).not.toHaveBeenCalled();
            expect(ActiveCanvas.applyImageOptions).not.toHaveBeenCalled();
            expect(pdfImage.setCoords).toHaveBeenCalled();
            expect(fabricPdfRenderer.renderPdfV1).not.toHaveBeenCalled();
            expect(fabricPdfRenderer.renderPdfV2).toHaveBeenCalledWith('test-pdf-path', 150, {
              height: 600,
              scale: 4,
              width: 300,
              left: 9,
              top: -5,
              origin: 'center',
              xOrientation: 'right-to-left',
              yOrientation: 'bottom-to-top',
            });

            expect(ActiveCanvas.removeObjectsFromBackgroundCanvas).toHaveBeenCalled();
            expect(ActiveCanvas.addImageToBackgroundCanvas).toHaveBeenCalledWith(pdfImage);
            expect(pdfImage.setCoords).toHaveBeenCalled();
            expect(pdfImage.name).toEqual('test-pdf-path_150_undefined');
            expect(pdfImage.originX).toBe('left');
            expect(pdfImage.originY).toBe('top');
            expect(pdfImage.left).toBe(147.75);
            expect(pdfImage.top).toBe(76.25);
            (ActiveCanvas.setBackgroundImageAsync as jasmine.Spy).calls.reset();
            (ActiveCanvas.applyImageOptions as jasmine.Spy).calls.reset();
            (fabricPdfRenderer.renderPdfV2 as jasmine.Spy).calls.reset();

            // emitting the same viewport should not render the pdf again
            viewport$.next({
              height: 600,
              scale: 4,
              width: 300,
              left: 9,
              top: -5,
              origin: 'center',
              xOrientation: 'right-to-left',
              yOrientation: 'bottom-to-top',
            });

            tick(50);
            expect(ActiveCanvas.setBackgroundImageAsync).not.toHaveBeenCalled();
            expect(ActiveCanvas.applyImageOptions).not.toHaveBeenCalled();
            expect(fabricPdfRenderer.renderPdfV1).not.toHaveBeenCalled();
            expect(fabricPdfRenderer.renderPdfV2).not.toHaveBeenCalled();
            expect(ActiveCanvas.removeObjectsFromBackgroundCanvas).toHaveBeenCalled();
            expect(ActiveCanvas.addImageToBackgroundCanvas).toHaveBeenCalledWith(pdfImage);
            expect(pdfImage.setCoords).toHaveBeenCalled();
            expect(pdfImage.name).toEqual('test-pdf-path_150_undefined');
            expect(pdfImage.originX).toBe('left');
            expect(pdfImage.originY).toBe('top');
            expect(pdfImage.left).toBe(147.75);
            expect(pdfImage.top).toBe(76.25);
          }));
        });
      });

      describe('if client CANNOT load PDFs', () => {
        beforeEach(() => {
          // @ts-ignore
          pdfLoader.isSupported = false;
        });

        it('should render PNG and NOT load PDF even if preferred', fakeAsync(async () => {
          canvasBackgroundManager.preferredRenderingMode$ = of('pdf');

          const loaded = await canvasBackgroundManager.loadBackground({
            pngPath: 'test-png-path',
            pdfPath: 'test-pdf-path',
            rotation: 0,
          });

          expect(sharedGraphicalTakeoffFacade.setDpi).toHaveBeenCalledWith(PNG_CONVERSION_DPI);
          expect(loaded).toBe(true);

          // it should render png
          expect(ActiveCanvas.setBackgroundImageAsync).toHaveBeenCalledWith('test-png-path', {
            crossOrigin: 'anonymous',
          });
          expect(ActiveCanvas.applyImageOptions).toHaveBeenCalledWith(
            { name: 'test-png-path', crossOrigin: 'anonymous' } as fabric.Image,
            undefined,
            0
          );

          // and then
          tick();

          // it should NOT load pdf even if preferred
          expect(fabricPdfRenderer.renderPdfV1).not.toHaveBeenCalled();
          expect(fabricPdfRenderer.renderPdfV2).not.toHaveBeenCalled();
          expect(ActiveCanvas.setBackgroundImageAsync).toHaveBeenCalledTimes(2); // only png + png with after load callback
        }));

        it('should return false if a subsequent request loaded a different source while PNG was rendering', fakeAsync(async () => {
          canvasBackgroundManager.preferredRenderingMode$ = of('pdf');

          const loaded1Promise = canvasBackgroundManager.loadBackground({
            pngPath: 'test-png-path1',
            pdfPath: 'test-pdf-path1',
            rotation: 0,
          });
          const loaded2Promise = canvasBackgroundManager.loadBackground({
            pngPath: 'test-png-path2',
            pdfPath: 'test-pdf-path2',
            rotation: 0,
          });

          const loaded1 = await loaded1Promise;
          const loaded2 = await loaded2Promise;

          expect(loaded1).toBe(false);
          expect(loaded2).toBe(true);
          tick();
        }));
      });
    });

    describe('if background source does NOT define PDF path', () => {
      it('should render SVG if path is defined', fakeAsync(async () => {
        const loaded = await canvasBackgroundManager.loadBackground({
          pngPath: 'test-png-path',
          svgPath: 'test-svg-path',
          rotation: 0,
        });

        expect(sharedGraphicalTakeoffFacade.setDpi).toHaveBeenCalledWith(Config.SVG_IMAGE_DPI);
        expect(loaded).toBe(true);

        // it should render png
        expect(ActiveCanvas.setBackgroundImageAsync).toHaveBeenCalledWith('test-svg-path', {
          crossOrigin: 'anonymous',
        });
        expect(ActiveCanvas.applyImageOptions).toHaveBeenCalledWith(
          { name: 'test-svg-path', crossOrigin: 'anonymous' } as fabric.Image,
          undefined,
          0
        );

        // and then
        tick();

        // it should NOT load pdf even if preferred
        expect(fabricPdfRenderer.renderPdfV1).not.toHaveBeenCalled();
        expect(fabricPdfRenderer.renderPdfV2).not.toHaveBeenCalled();
        expect(ActiveCanvas.setBackgroundImageAsync).toHaveBeenCalledTimes(2); // only svg + svg with after load callback
      }));

      it('should dispose and clear a previously rendered background ', fakeAsync(async () => {
        const backgroundImage = {
          dispose: jasmine.createSpy('overlayImage.dispose') as any,
        } as fabric.Image;
        ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

        await canvasBackgroundManager.loadBackground({
          pngPath: 'test-png-path',
          rotation: 0,
        });

        expect(ActiveCanvas.backgroundCanvas.backgroundImage.dispose).toHaveBeenCalled();
        expect(ActiveCanvas.backgroundCanvas.clear).toHaveBeenCalled();
      }));

      it('should render PNG if SVG path is not defined', fakeAsync(async () => {
        const loaded = await canvasBackgroundManager.loadBackground({
          pngPath: 'test-png-path',
          rotation: 0,
        });

        expect(sharedGraphicalTakeoffFacade.setDpi).toHaveBeenCalledWith(PNG_CONVERSION_DPI);
        expect(loaded).toBe(true);

        // it should render png
        expect(ActiveCanvas.setBackgroundImageAsync).toHaveBeenCalledWith('test-png-path', {
          crossOrigin: 'anonymous',
        });
        expect(ActiveCanvas.applyImageOptions).toHaveBeenCalledWith(
          { name: 'test-png-path', crossOrigin: 'anonymous' } as fabric.Image,
          undefined,
          0
        );

        // and then
        tick();

        // it should NOT load pdf even if preferred
        expect(fabricPdfRenderer.renderPdfV1).not.toHaveBeenCalled();
        expect(fabricPdfRenderer.renderPdfV2).not.toHaveBeenCalled();
        expect(ActiveCanvas.setBackgroundImageAsync).toHaveBeenCalledTimes(2); // only png + png with after load callback
      }));

      it('should return false if a subsequent request loaded a different source while svg was rendering', fakeAsync(async () => {
        const loaded1Promise = canvasBackgroundManager.loadBackground({
          pngPath: 'test-png-path1',
          svgPath: 'test-svg-path1',
          rotation: 0,
        });
        const loaded2Promise = canvasBackgroundManager.loadBackground({
          pngPath: 'test-png-path2',
          svgPath: 'test-svg-path2',
          rotation: 0,
        });

        const loaded1 = await loaded1Promise;
        const loaded2 = await loaded2Promise;

        expect(loaded1).toBe(false);
        expect(loaded2).toBe(true);
        tick();
      }));

      it('should call afterImageLoadedCallback when SVG image is loaded and when set observable emits', fakeAsync(async () => {
        const preferredRenderingMode$ = new BehaviorSubject<'default' | 'pdf'>('pdf');
        canvasBackgroundManager.preferredRenderingMode$ = preferredRenderingMode$;

        const callback1 = jasmine.createSpy('callback1');
        const callback2 = jasmine.createSpy('callback2');
        const afterImageLoadedCallback$ = new BehaviorSubject<(img: fabric.Image) => void>(callback1);
        canvasBackgroundManager.afterDefaultImageLoadedCallback$ = afterImageLoadedCallback$;

        (ActiveCanvas.setBackgroundImageAsync as jasmine.Spy).and.callFake((imgOrUrl) => {
          ActiveCanvas.backgroundCanvas.backgroundImage =
            typeof imgOrUrl === 'string' ? ({ name: imgOrUrl } as fabric.Image) : imgOrUrl;
        });

        await canvasBackgroundManager.loadBackground({
          pngPath: 'test-png-path',
          svgPath: 'test-svg-path',
          rotation: 0,
        });
        tick(50);

        expect(callback1).toHaveBeenCalledTimes(1);
        expect(callback1).toHaveBeenCalledWith({ name: 'test-svg-path' }); // even though pdf is preferred, svg is used because pdf does not exist
        expect(callback2).not.toHaveBeenCalled();
        callback1.calls.reset();

        preferredRenderingMode$.next('default');
        afterImageLoadedCallback$.next(callback2);
        tick(50);

        expect(callback1).not.toHaveBeenCalled();
        expect(callback2).toHaveBeenCalledTimes(1);
        expect(callback2).toHaveBeenCalledWith({ name: 'test-svg-path' });
      }));
    });
  });
});

function defer<T>() {
  let resolve: (value: T | PromiseLike<T>) => void;
  let reject: (reason?: any) => void;
  const promise = new Promise<T>((_resolve, _reject) => {
    resolve = _resolve;
    reject = _reject;
  });
  return { resolve, reject, promise };
}
