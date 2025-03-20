import { SelectModelPropertiesRowSelectorCellTemplate } from './select-model-properties-row-selector-cell-template';

describe(SelectModelPropertiesRowSelectorCellTemplate.name, () => {
  const cellObject = {
    key: 'rowKey',
    component: {
      selectRows: (keys: string[], preserve: boolean) => {},
      deselectRows: (keys: string[]) => {},
    }
  };
  let selectRowSpy: jest.SpyInstance;
  let deSelectRowSpy: jest.SpyInstance;

  beforeEach(() => {
    selectRowSpy = jest.spyOn(cellObject.component, 'selectRows');
    deSelectRowSpy = jest.spyOn(cellObject.component, 'deselectRows');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should call selectRows on the data grid component to relay the selection, when checkbox is checked', () => {
    const component = new SelectModelPropertiesRowSelectorCellTemplate();

    component.onValueChanged(cellObject, { value: true });

    expect(selectRowSpy).toHaveBeenCalledExactlyOnceWith([cellObject.key], true);
    expect(deSelectRowSpy).not.toHaveBeenCalled();
  });

  it('should call deselectRows on the data grid component to relay the deselection, when checkbox is unchecked', () => {
    const component = new SelectModelPropertiesRowSelectorCellTemplate();

    component.onValueChanged(cellObject, { value: false });

    expect(deSelectRowSpy).toHaveBeenCalledExactlyOnceWith([cellObject.key]);
    expect(selectRowSpy).not.toHaveBeenCalled();
  });
});
