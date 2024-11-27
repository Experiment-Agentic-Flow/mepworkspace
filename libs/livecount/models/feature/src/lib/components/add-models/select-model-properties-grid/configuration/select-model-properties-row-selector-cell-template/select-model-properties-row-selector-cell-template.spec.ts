import { SelectModelPropertiesRowSelectorCellTemplate } from './select-model-properties-row-selector-cell-template';

describe(SelectModelPropertiesRowSelectorCellTemplate.name, () => {
  const cellObject = {
    key: 'rowKey',
    component: {
      selectRows: (keys: string[], preserve: boolean) => {},
      deselectRows: (keys: string[]) => {},
    }
  };
  let selectRowSpy: jasmine.Spy;
  let deSelectRowSpy: jasmine.Spy;

  beforeEach(() => {
    selectRowSpy = spyOn(cellObject.component, 'selectRows');
    deSelectRowSpy = spyOn(cellObject.component, 'deselectRows');
  });

  it('should call selectRows on the data grid component to relay the selection, when checkbox is checked', () => {
    const component = new SelectModelPropertiesRowSelectorCellTemplate();

    component.onValueChanged(cellObject, { value: true });

    expect(selectRowSpy).toHaveBeenCalledOnceWith([cellObject.key], true);
    expect(deSelectRowSpy).not.toHaveBeenCalled();
  });

  it('should call deselectRows on the data grid component to relay the deselection, when checkbox is unchecked', () => {
    const component = new SelectModelPropertiesRowSelectorCellTemplate();

    component.onValueChanged(cellObject, { value: false });

    expect(deSelectRowSpy).toHaveBeenCalledOnceWith([cellObject.key]);
    expect(selectRowSpy).not.toHaveBeenCalled();
  });
});
