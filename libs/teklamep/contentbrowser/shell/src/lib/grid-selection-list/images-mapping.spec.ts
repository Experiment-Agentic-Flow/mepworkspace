import { ImagesMapping } from './images-mapping';

describe('ImagesMapping', () => {
  it('get images', () => {
    const result = ImagesMapping.CategoryImages;

    expect(result).toEqual(ImagesMapping.CategoryImages);
  });
});
