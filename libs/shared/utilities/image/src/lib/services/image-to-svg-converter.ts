import { Injectable } from '@angular/core';
import type { BinaryImageConverterParams, Options } from 'vectortracer';

@Injectable({
  providedIn: 'root',
})
export class ImageToSvgConverter {
  async imageDataToSvg(imageData: ImageData) {
    const { BinaryImageConverter } = await import('vectortracer');
    const params: BinaryImageConverterParams = {
      debug: false,
    };
    const options: Options = {
      attributes: '',
      backgroundColor: '',
      invert: false,
      pathFill: '',
    };

    const converter = new BinaryImageConverter(imageData, params, options);

    const tickMs = 50;
    return new Promise<string>((resolve) => {
      let done = false;
      let progress = 0;
      const tick = () => {
        done = converter.tick();
        progress = converter.progress();
        if (!done) {
          setTimeout(tick, tickMs);
        } else {
          const result = converter.getResult();
          converter.free();
          resolve(result);
        }
      };
      converter.init();
      setTimeout(tick, tickMs);
    });
  }
}
