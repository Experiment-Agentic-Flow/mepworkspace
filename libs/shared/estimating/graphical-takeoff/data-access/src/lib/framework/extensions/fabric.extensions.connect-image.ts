import { Injectable } from '@angular/core';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { ProjectFilesCache } from '@hcworkspace/shared/platform/project-files/data-access';
import { fabric } from 'fabric';

@Injectable({
  providedIn: 'root',
})
export class FabricExtensionsConnectImage {
  constructor(private projectFilesCache: ProjectFilesCache) {}

  initialize() {
    const projectFilesCache = this.projectFilesCache;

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

      const connectImageUrl = projectFilesCache.getUrlFromCacheOrCallback(obj.connectFileId);
      if (!connectImageUrl) {
        projectFilesCache.cacheImageUrl(obj.connectFileId).then((url) => {
          _setImageFromUrl(obj, url);
        });
        return;
      }

      _setImageFromUrl(obj, connectImageUrl);
    }

    function _setImageElement(obj: fabric.ConnectImage, img: HTMLImageElement) {
      // remove placeholder style
      delete obj.strokeWidth;
      delete obj.stroke;
      delete obj.backgroundColor;

      obj.setElement(img);
      obj._requestRerender();
    }

    function _setImageFromUrl(obj: fabric.ConnectImage, url: string) {
      fabric.util.loadImage(url, (img) => {
        _setImageElement(obj, img);
      });
    }

    fabric.ConnectImage = fabric.util.createClass(fabric.Image, extension);

    fabric.ConnectImage.fromObject = function (object, callback?, forceAsync?) {
      return fabric.Object._fromObject('ConnectImage', object, callback, forceAsync) as fabric.ConnectImage;
    };
  }
}
