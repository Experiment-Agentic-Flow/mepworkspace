import { createGroupPanelOptions, dxGroupPanelOptions, defaultGroupPanelOptions } from './group-panel-options';

describe('createGroupPanelOptions', () => {
  it('should return default group panel options when no options are provided', () => {
    const result = createGroupPanelOptions();
    expect(result).toEqual(defaultGroupPanelOptions);
  });

  it('should override default options with provided options', () => {
    const options: Partial<dxGroupPanelOptions> = {
      allowColumnDragging: false,
      emptyPanelText: 'No data',
      visible: true,
    };
    const expectedOptions: dxGroupPanelOptions = {
      ...defaultGroupPanelOptions,
      ...options,
    };
    const result = createGroupPanelOptions(options);
    expect(result).toEqual(expectedOptions);
  });
});
