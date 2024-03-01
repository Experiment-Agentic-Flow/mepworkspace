import { Injectable } from '@angular/core';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { fabric } from 'fabric';
import { FabricExtensionsConnectImageCache } from './fabric.extensions.connect-image.cache';

@Injectable({
  providedIn: 'root',
})
export class FabricExtensionsConnectImage {
  constructor(private cache: FabricExtensionsConnectImageCache) {}

  initialize() {
    const cache = this.cache;

    const extension: Partial<fabric.ConnectImage> = {
      type: AnnotationType.connectImage,
      groupType: AnnotationGroupType.image,

      initialize(this: fabric.ConnectImage, options: Partial<fabric.ConnectImage>) {
        options ||= {};
        this.callSuper('initialize', undefined, options);

        _setImageFromConnectFileId(this);

        return this;
      },
    };

    function _setImageFromConnectFileId(obj: fabric.ConnectImage) {
      // set placeholder style
      obj.strokeWidth = 1;
      obj.stroke = '#bdbdbd';
      obj.backgroundColor = '#f1f1f6';

      if (!obj.connectFileId) {
        return;
      }

      const connectImage = cache.getImageFromCache(obj.connectFileId);
      if (!connectImage) {
        cache.cacheImage(obj.connectFileId).then((img) => {
          _setImageElement(obj, img);
        });
        return;
      }

      _setImageElement(obj, connectImage);
    }

    function _setImageElement(obj: fabric.ConnectImage, img: HTMLImageElement) {
      // remove placeholder style
      delete obj.strokeWidth;
      delete obj.stroke;
      delete obj.backgroundColor;

      obj.setElement(img);
      obj._requestRerender();
    }

    fabric.ConnectImage = fabric.util.createClass(fabric.Image, extension);

    fabric.ConnectImage.fromObject = function (object, callback?, forceAsync?) {
      return fabric.Object._fromObject('ConnectImage', object, callback, forceAsync) as fabric.ConnectImage;
    };
  }
}
