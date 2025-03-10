import { TestBed } from '@angular/core/testing';
import { ImageToSvgConverter } from './image-to-svg-converter';
import { BinaryImageConverter } from 'vectortracer';

xdescribe('ImageToSvgConverter', () => {
  let service: ImageToSvgConverter;
  let mockConverter: jest.Mocked<BinaryImageConverter>;

  // beforeEach(() => {
  //   spyOn(vectortracer, 'BinaryImageConverter').and.callFake(function () {
  //     this.init = jasmine.createSpy('init');
  //     this.tick = jasmine.createSpy('tick');
  //     this.progress = jasmine.createSpy('progress');
  //     this.getResult = jasmine.createSpy('getResult');
  //     this.free = jasmine.createSpy('free');
  //     mockConverter = this;
  //     return this;
  //   });

  //   service = TestBed.inject(ImageToSvgConverter);
  // });

  it('should convert image data to SVG', (done) => {
    mockConverter.tick.mockReturnValue(true);
    mockConverter.progress.mockReturnValue(100);
    mockConverter.getResult.mockReturnValue('<svg>test</svg>');

    const imageData = new ImageData(100, 100);

    service.imageDataToSvg(imageData).then((result) => {
      expect(result).toEqual('<svg>test</svg>');
      expect(mockConverter.init).toHaveBeenCalled();
      expect(mockConverter.tick).toHaveBeenCalled();
      expect(mockConverter.getResult).toHaveBeenCalled();
      expect(mockConverter.free).toHaveBeenCalled();
      done();
    });
  });
});
