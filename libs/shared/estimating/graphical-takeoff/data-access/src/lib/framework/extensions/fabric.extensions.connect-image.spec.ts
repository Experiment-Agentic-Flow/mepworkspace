import { TestBed } from '@angular/core/testing';
import { ImageAnnotation, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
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

    jest.spyOn(console, 'warn').mockImplementation();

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
    jest.spyOn(fabric.util, 'createClass');

    connectImageExtension.initialize();

    expect(fabric.util.createClass).toHaveBeenCalled();
    expect(fabric.ConnectImage).toBeDefined();
  });

  it('should retrieve image from cache if available', (done) => {
    connectImageExtension.initialize();

    const testImage = new Image();
    jest.spyOn(connectImageCacheExtension, 'getImageFromCache').mockReturnValue(testImage);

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
    jest.spyOn(connectImageCacheExtension, 'getImageFromCache').mockReturnValue(undefined);
    jest.spyOn(connectImageCacheExtension, 'cacheImage').mockReturnValue(Promise.resolve(testImage));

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

    jest.spyOn(connectImageCacheExtension, 'getImageFromCache').mockReturnValue(undefined);
    jest.spyOn(connectImageCacheExtension, 'cacheImage').mockReturnValue(Promise.reject());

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
    jest.spyOn(connectImageCacheExtension, 'getImageFromCache').mockReturnValue(undefined);
    jest.spyOn(connectImageCacheExtension, 'cacheImage').mockResolvedValue(testImage);

    fabric.ConnectImage.fromObject(
      { connectFileId: 'test-id' } as UngroupedAnnotation<ImageAnnotation>,
      (connectImage) => {
        setTimeout(() => {
          jest.spyOn(connectImage, 'callSuper').mockImplementation();
          expect(connectImage._hasNoImage).toEqual(false);
          expect(svgRenderer.setCanvasContext).not.toHaveBeenCalled();
          expect(svgRenderer.renderFromCacheByUrl).not.toHaveBeenCalled();

          const ctx = {
            fillText: jest.fn().mockName('ctx.fillText') as any,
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

    jest.spyOn(connectImageCacheExtension, 'getImageFromCache').mockReturnValue(undefined);
    jest.spyOn(connectImageCacheExtension, 'cacheImage').mockReturnValue(Promise.resolve(null));

    fabric.ConnectImage.fromObject(
      { connectFileId: 'test-id' } as UngroupedAnnotation<ImageAnnotation>,
      (connectImage) => {
        setTimeout(() => {
          const ctx = {
            fillText: jest.fn().mockName('ctx.fillText') as any,
          } as CanvasRenderingContext2D;
          jest.spyOn(connectImage, 'callSuper').mockImplementation();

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
          expect(ctx.fillText).toHaveBeenCalledTimes(1);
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

  it('should set "No image available" text when icon failed to render as svg', (done) => {
    connectImageExtension.initialize();

    jest.spyOn(connectImageCacheExtension, 'getImageFromCache').mockReturnValue(undefined);
    jest.spyOn(connectImageCacheExtension, 'cacheImage').mockReturnValue(Promise.resolve(null));
    svgRenderer.renderFromCacheByUrl = jest
      .fn()
      .mockName('svgRenderer.renderFromCacheByUrl')
      .mockImplementation(() => {
        throw new Error('failed to render image');
      });

    fabric.ConnectImage.fromObject(
      { connectFileId: 'test-id' } as UngroupedAnnotation<ImageAnnotation>,
      (connectImage) => {
        setTimeout(() => {
          const ctx = {
            fillText: jest.fn().mockName('ctx.fillText') as any,
          } as CanvasRenderingContext2D;
          jest.spyOn(connectImage, 'callSuper').mockImplementation();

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

          expect(console.warn).toHaveBeenCalledTimes(1);
          expect(console.warn).toHaveBeenCalledWith('connect image _render error', expect.any(Error));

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

    jest.spyOn(connectImageCacheExtension, 'getImageFromCache').mockReturnValue(undefined);
    jest.spyOn(connectImageCacheExtension, 'cacheImage').mockReturnValue(null);

    fabric.ConnectImage.fromObject({} as UngroupedAnnotation<ImageAnnotation>);

    expect(connectImageCacheExtension.cacheImage).not.toHaveBeenCalled();
    expect(connectImageCacheExtension.getImageFromCache).not.toHaveBeenCalled();
  });
});
