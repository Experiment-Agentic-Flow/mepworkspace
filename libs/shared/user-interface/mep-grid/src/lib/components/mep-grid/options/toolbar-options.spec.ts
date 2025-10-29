import { createToolbarOptions } from './toolbar-options';

describe('MEPToolbarOptions', () => {
  it('should provide default toolbar options', () => {
    const options = createToolbarOptions();

    expect(options.visible).toEqual(false);
    expect(options.items).toEqual([]);
    expect(options.showColumnPicker).toBeFalsy();
    expect(options.columnPickerLocation).toEqual('left');
  });

  it('should maintain configured toolbar options over their defaults', () => {
    const options = createToolbarOptions({
      visible: true,
      items: [{ template: '12346' }],
      columnPickerLocation: 'right',
    });

    expect(options.visible).toEqual(true);
    expect(options.columnPickerLocation).toEqual('right');
    expect(options.items).toEqual([{ template: '12346' }]);
  });
});
