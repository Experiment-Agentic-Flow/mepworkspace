import { Injectable } from '@angular/core';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { TranslocoService } from '@jsverse/transloco';
import { fabric } from 'fabric';
import { IConnectImageOptions } from 'fabric/fabric-impl';
import { SvgRenderer } from '../renderers/svg-renderer';
import { FabricExtensionsConnectImageCache } from './fabric.extensions.connect-image.cache';

@Injectable({
  providedIn: 'root',
})
export class FabricExtensionsConnectImage {
  constructor(
    private cache: FabricExtensionsConnectImageCache,
    private svgRenderer: SvgRenderer,
    private translocoService: TranslocoService
  ) {}

  initialize() {
    const cache = this.cache;
    const svgRenderer = this.svgRenderer;
    const translocoService = this.translocoService;

    const noImageAvailableUrl = '/assets/estimation/images/no-image-available.svg';
    svgRenderer.cacheByUrl(noImageAvailableUrl);

    const extension: Partial<fabric.ConnectImage> = {
      type: AnnotationType.connectImage,
      groupType: AnnotationGroupType.image,

      initialize(this: fabric.ConnectImage, options: IConnectImageOptions) {
        options ||= {};
        this.callSuper('initialize', undefined, options);

        _setImageFromConnectFileId(this);

        return this;
      },

      _render(this: fabric.ConnectImage, ctx: CanvasRenderingContext2D) {
        this.callSuper('_render', ctx);

        if (this._hasNoImage) {
          svgRenderer.setCanvasContext(ctx);
          try {
            const size = Math.min(this.width, this.height);

            const positionY = size * -0.05; // 5% above the center
            svgRenderer.renderFromCacheByUrl(noImageAvailableUrl, size * 0.2, null, null, null, 0, positionY);
          } catch (e) {
            console.warn('connect image _render error', e);
          }

          drawNoImageAvailableText(this, ctx);
        }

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
          if (!img) {
            obj._hasNoImage = true;
            obj._requestRerender();

            return;
          }

          _setImageElement(obj, img);
          obj._hasNoImage = false;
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

    function drawNoImageAvailableText(obj: fabric.ConnectImage, ctx: CanvasRenderingContext2D) {
      const size = Math.min(obj.width, obj.height);

      const fontSize = size * 0.07; // 7% of an image with size 282 is approximately 18px
      ctx.font = `bold ${fontSize}px open sans`;

      ctx.fillStyle = '#464B52';
      ctx.textAlign = 'center';

      const positionY = size * 0.14; // 14% below the center
      ctx.fillText(
        `${translocoService.translate('graphicalTakeoffDataAccess.imageDeletedFromConnect.noImageAvailable')}`,
        0,
        positionY
      );
    }

    fabric.ConnectImage = fabric.util.createClass(fabric.Image, extension);

    fabric.ConnectImage.fromObject = function (object, callback?, forceAsync?) {
      return fabric.Object._fromObject('ConnectImage', object, callback, forceAsync) as fabric.ConnectImage;
    };
  }
}
