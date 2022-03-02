import { createFilterOptions } from './filter-options';

describe('createFilterOptions', () => {
  it('should provide default grid filter row options', () => {
    const options = createFilterOptions();

    expect(options.visible).toBeFalsy();
  });

  it('should maintain configured filter row options over their defaults', () => {
    const options = createFilterOptions({
      visible: true,
    });

    expect(options.visible).toBeTruthy();
  });
});
