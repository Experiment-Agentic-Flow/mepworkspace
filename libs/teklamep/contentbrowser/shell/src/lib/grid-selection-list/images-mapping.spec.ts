/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ImagesMapping } from './images-mapping';

describe('ImagesMapping', () => {
  it('get images', () => {
    const result = ImagesMapping.CategoryImagesPath;

    expect(result).toEqual(ImagesMapping.CategoryImagesPath);
  });
});
