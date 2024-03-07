import { Injectable } from '@angular/core';
import { BinaryImageConverter, BinaryImageConverterParams, Options } from 'vectortracer';

export const vectortracer = {
  BinaryImageConverter
};

@Injectable({
  providedIn: 'root',
})
export class ImageToSvgConverter {
  async imageDataToSvg(imageData: ImageData) {
    const params: BinaryImageConverterParams = {
      debug: false,
    };
    const options: Options = {
      attributes: '',
      backgroundColor: '',
      invert: false,
      pathFill: '',
    };

    const converter = new vectortracer.BinaryImageConverter(imageData, params, options);

    return new Promise<string>((resolve) => {
      let done = false;
      let progress = 0;
      const tick = () => {
        done = converter.tick();
        progress = converter.progress();
        if (!done) {
          setTimeout(tick, 0);
        } else {
          const result = converter.getResult();
          converter.free();
          resolve(result);
        }
      };
      converter.init();
      setTimeout(tick, 0);
    });
  }
}
