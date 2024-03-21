import { TestBed } from '@angular/core/testing';
import { ImageAnnotation, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import { SvgRenderer } from '../renderers/svg-renderer';
import { FabricExtensionsConnectImage } from './fabric.extensions.connect-image';
import { FabricExtensionsConnectImageCache } from './fabric.extensions.connect-image.cache';
import { FabricExtensionsObject } from './fabric.extensions.object';

describe('FabricExtensionsConnectImage', () => {
  let connectImageExtension: FabricExtensionsConnectImage;
  let connectImageCacheExtension: FabricExtensionsConnectImageCache;
  let svgRenderer: SvgRenderer;

  beforeEach(() => {
    connectImageCacheExtension = MockService(FabricExtensionsConnectImageCache);

    svgRenderer = MockService(SvgRenderer);
    spyOnAllFunctions(svgRenderer);

    spyOn(console, 'warn');

    FabricExtensionsObject.initialize();

    connectImageExtension = TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        FabricExtensionsConnectImage,
        {
          provide: FabricExtensionsConnectImageCache,
          useValue: connectImageCacheExtension,
        },
        { provide: SvgRenderer, useValue: svgRenderer },
      ],
    }).inject(FabricExtensionsConnectImage);
  });

  it('should initialize fabric.ConnectImage and set up extensions', () => {
    spyOn(fabric.util, 'createClass').and.callThrough();

    connectImageExtension.initialize();

    expect(fabric.util.createClass).toHaveBeenCalled();
    expect(fabric.ConnectImage).toBeDefined();
  });

  it('should retrieve image from cache if available', (done) => {
    connectImageExtension.initialize();

    const testImage = new Image();
    spyOn(connectImageCacheExtension, 'getImageFromCache').and.returnValue(testImage);

    fabric.ConnectImage.fromObject(
      { connectFileId: 'test-id' } as UngroupedAnnotation<ImageAnnotation>,
      (connectImage) => {
        expect(connectImageCacheExtension.getImageFromCache).toHaveBeenCalledWith('test-id');
        expect(connectImage.getElement()).toBe(testImage);
        done();
      }
    );
  });

  it('should cache and set image if not available in cache', (done) => {
    connectImageExtension.initialize();

    const testImage = new Image();
    spyOn(connectImageCacheExtension, 'getImageFromCache').and.returnValue(undefined);
    spyOn(connectImageCacheExtension, 'cacheImage').and.returnValue(Promise.resolve(testImage));

    fabric.ConnectImage.fromObject(
      { connectFileId: 'test-id' } as UngroupedAnnotation<ImageAnnotation>,
      (connectImage) => {
        expect(connectImage.strokeWidth).toEqual(1);
        expect(connectImage.stroke).toEqual('#bdbdbd');
        expect(connectImage.backgroundColor).toEqual('#f1f1f6');

        setTimeout(() => {
          expect(connectImage.strokeWidth).toBeFalsy();
          expect(connectImage.stroke).toBeFalsy();
          expect(connectImage.backgroundColor).toBeFalsy();
          expect(connectImage.getElement()).toEqual(testImage);

          expect(connectImageCacheExtension.cacheImage).toHaveBeenCalledWith('test-id');
          expect(connectImageCacheExtension.getImageFromCache).toHaveBeenCalledWith('test-id');
          done();
        });
      }
    );
  });

  it('should set object with placeholder values if cacheImage fails', (done) => {
    connectImageExtension.initialize();

    spyOn(connectImageCacheExtension, 'getImageFromCache').and.returnValue(undefined);
    spyOn(connectImageCacheExtension, 'cacheImage').and.returnValue(Promise.reject());

    fabric.ConnectImage.fromObject(
      { connectFileId: 'test-id' } as UngroupedAnnotation<ImageAnnotation>,
      (connectImage) => {
        expect(connectImage.strokeWidth).toEqual(1);
        expect(connectImage.stroke).toEqual('#bdbdbd');
        expect(connectImage.backgroundColor).toEqual('#f1f1f6');

        setTimeout(() => {
          expect(connectImage.strokeWidth).toEqual(1);
          expect(connectImage.stroke).toEqual('#bdbdbd');
          expect(connectImage.backgroundColor).toEqual('#f1f1f6');
          done();
        });
      }
    );

    expect(connectImageCacheExtension.cacheImage).toHaveBeenCalledWith('test-id');
    expect(connectImageCacheExtension.getImageFromCache).toHaveBeenCalledWith('test-id');
  });

  it('should not render the image again if image cached successfully', (done) => {
    connectImageExtension.initialize();

    const testImage = new Image(200, 300);
    spyOn(connectImageCacheExtension, 'getImageFromCache').and.returnValue(undefined);
    spyOn(connectImageCacheExtension, 'cacheImage').and.resolveTo(testImage);

    fabric.ConnectImage.fromObject(
      { connectFileId: 'test-id' } as UngroupedAnnotation<ImageAnnotation>,
      (connectImage) => {
        setTimeout(() => {
          spyOn(connectImage, 'callSuper');
          expect(connectImage._hasNoImage).toEqual(false);
          expect(svgRenderer.setCanvasContext).not.toHaveBeenCalled();
          expect(svgRenderer.renderFromCacheByUrl).not.toHaveBeenCalled();

          const ctx = {
            fillText: jasmine.createSpy('ctx.fillText') as any,
          } as CanvasRenderingContext2D;

          connectImage._render(ctx);

          expect(ctx.font).toEqual(undefined);
          expect(ctx.fillStyle).toEqual(undefined);
          expect(ctx.textAlign).toEqual(undefined);
          expect(ctx.fillText).not.toHaveBeenCalled();

          done();
        });
      }
    );

    expect(connectImageCacheExtension.cacheImage).toHaveBeenCalledWith('test-id');
    expect(connectImageCacheExtension.getImageFromCache).toHaveBeenCalledWith('test-id');
  });

  it('should render the image again and place "No image available" icon and text if image deleted from Connect', (done) => {
    connectImageExtension.initialize();

    spyOn(connectImageCacheExtension, 'getImageFromCache').and.returnValue(undefined);
    spyOn(connectImageCacheExtension, 'cacheImage').and.resolveTo(null);

    fabric.ConnectImage.fromObject(
      { connectFileId: 'test-id' } as UngroupedAnnotation<ImageAnnotation>,
      (connectImage) => {
        setTimeout(() => {
          const ctx = {
            fillText: jasmine.createSpy('ctx.fillText') as any,
          } as CanvasRenderingContext2D;
          spyOn(connectImage, 'callSuper');

          connectImage._render(ctx);

          expect(connectImage._hasNoImage).toEqual(true);
          expect(svgRenderer.setCanvasContext).toHaveBeenCalledWith(ctx);
          expect(svgRenderer.renderFromCacheByUrl).toHaveBeenCalledWith(
            '/assets/estimation/images/no-image-available.svg',
            0,
            null,
            null,
            null,
            0,
            -0
          );

          expect(ctx.font).toEqual('bold 0px open sans');
          expect(ctx.fillStyle).toEqual('#464B52');
          expect(ctx.textAlign).toEqual('center');
          expect(ctx.fillText).toHaveBeenCalledOnceWith(
            'graphicalTakeoffDataAccess.imageDeletedFromConnect.noImageAvailable',
            0,
            0
          );

          done();
        });
      }
    );

    expect(connectImageCacheExtension.cacheImage).toHaveBeenCalledWith('test-id');
    expect(connectImageCacheExtension.getImageFromCache).toHaveBeenCalledWith('test-id');
  });

  it('should set "No image available" text when icon failed to render as svg', (done) => {
    connectImageExtension.initialize();

    spyOn(connectImageCacheExtension, 'getImageFromCache').and.returnValue(undefined);
    spyOn(connectImageCacheExtension, 'cacheImage').and.resolveTo(null);
    svgRenderer.renderFromCacheByUrl = jasmine
      .createSpy('svgRenderer.renderFromCacheByUrl')
      .and.throwError('failed to render image');

    fabric.ConnectImage.fromObject(
      { connectFileId: 'test-id' } as UngroupedAnnotation<ImageAnnotation>,
      (connectImage) => {
        setTimeout(() => {
          const ctx = {
            fillText: jasmine.createSpy('ctx.fillText') as any,
          } as CanvasRenderingContext2D;
          spyOn(connectImage, 'callSuper');

          connectImage._render(ctx);

          expect(connectImage._hasNoImage).toEqual(true);
          expect(svgRenderer.setCanvasContext).toHaveBeenCalledWith(ctx);
          expect(svgRenderer.renderFromCacheByUrl).toHaveBeenCalledWith(
            '/assets/estimation/images/no-image-available.svg',
            0,
            null,
            null,
            null,
            0,
            -0
          );

          expect(console.warn).toHaveBeenCalledOnceWith('connect image _render error', jasmine.any(Error));

          expect(ctx.font).toEqual('bold 0px open sans');
          expect(ctx.fillStyle).toEqual('#464B52');
          expect(ctx.textAlign).toEqual('center');
          expect(ctx.fillText).toHaveBeenCalledWith(
            'graphicalTakeoffDataAccess.imageDeletedFromConnect.noImageAvailable',
            0,
            0
          );

          done();
        });
      }
    );

    expect(connectImageCacheExtension.cacheImage).toHaveBeenCalledWith('test-id');
    expect(connectImageCacheExtension.getImageFromCache).toHaveBeenCalledWith('test-id');
  });

  it('should do nothing if image does not has a connectFileId', () => {
    connectImageExtension.initialize();

    spyOn(connectImageCacheExtension, 'getImageFromCache').and.returnValue(undefined);
    spyOn(connectImageCacheExtension, 'cacheImage').and.resolveTo(null);

    fabric.ConnectImage.fromObject({} as UngroupedAnnotation<ImageAnnotation>);

    expect(connectImageCacheExtension.cacheImage).not.toHaveBeenCalled();
    expect(connectImageCacheExtension.getImageFromCache).not.toHaveBeenCalled();
  });
});
