import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ImageAnnotation, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import { FabricExtensionsConnectImage } from './fabric.extensions.connect-image';
import { FabricExtensionsConnectImageCache } from './fabric.extensions.connect-image.cache';
import { FabricExtensionsObject } from './fabric.extensions.object';

fdescribe('FabricExtensionsConnectImage', () => {
  let connectImageExtension: FabricExtensionsConnectImage;
  let connectImageCacheExtension: FabricExtensionsConnectImageCache;

  beforeEach(() => {
    connectImageCacheExtension = MockService(FabricExtensionsConnectImageCache);
    //spyOnAllFunctions(fabricExtensionConnectImageCache);

    FabricExtensionsObject.initialize();

    connectImageExtension = TestBed.configureTestingModule({
      providers: [
        FabricExtensionsConnectImage,
        {
          provide: FabricExtensionsConnectImageCache,
          useValue: connectImageCacheExtension,
        },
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

    const testImage = new Image();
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
});
