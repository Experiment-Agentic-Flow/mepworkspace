import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { ColumnChooserConfigModel } from './column-chooser-config.model';
import { SectionModel } from './section.model';
import { dxDataGridColumn } from 'devextreme/ui/data_grid';
import { InfoModal } from './info-modal.model';
import { StepperItem } from './stepper-item.model';

describe('ColumnChooserConfig', () => {
  it('should create model', () => {
    const model = new ColumnChooserConfigModel();

    expect(model).toBeTruthy();
  });

  it('should assign custom values to all properties', () => {
    const grid = {} as MEPGridComponent;
    const sections = [{}] as SectionModel[];
    const columns = [{}] as dxDataGridColumn[];

    const model = Object.assign(new ColumnChooserConfigModel(), {
      mepGrid: grid,
      sections,
      columns,
    });

    expect(model).toEqual({
      mepGrid: grid,
      sections,
      columns,
    });
  });
});

describe('InfoModal', () => {
  it('should create model', () => {
    const model = new InfoModal();

    expect(model).toBeTruthy();
  });

  it('should assign default values to all properties', () => {
    const model = new InfoModal();

    expect(model.id).toBe('infoModal');
    expect(model.width).toBe('475');
    expect(model.title).toBe('Default Title');
    expect(model.subtitle).toBe('Default Subtitle');
    expect(model.primaryBtnText).toBe('Submit');
    expect(model.secondaryBtnText).toBe('Cancel');
    expect(model.useEvents).toBe(true);
  });

  it('should assign custom values to all properties', () => {
    const model = Object.assign(new InfoModal(), {
      id: 'customModal',
      width: '600',
      title: 'Custom Title',
      subtitle: 'Custom Subtitle',
      primaryBtnText: 'Confirm',
      secondaryBtnText: 'Dismiss',
      useEvents: false,
    });

    expect(model).toEqual({
      id: 'customModal',
      width: '600',
      title: 'Custom Title',
      subtitle: 'Custom Subtitle',
      primaryBtnText: 'Confirm',
      secondaryBtnText: 'Dismiss',
      useEvents: false,
    });
  });
});

describe('SectionModel', () => {
  it('should create model', () => {
    const model = new SectionModel();

    expect(model).toBeTruthy();
  });

  it('should assign custom values to all properties', () => {
    const model = new SectionModel();
    const id = 'customModal';
    const title = 'Custom Title';
    const columns = [{}] as dxDataGridColumn[];
    const dragAndDropEnabled = true;
    const hideSelectAllOption = true;
    const numberOfVisibleColumns = 3;

    model.id = id;
    model.title = title;
    model.columns = columns;
    model.dragAndDropEnabled = dragAndDropEnabled;
    model.hideSelectAllOption = hideSelectAllOption;
    model.numberOfVisibleColumns = numberOfVisibleColumns;

    expect(model.id).toBe(id);
    expect(model.title).toBe(title);
    expect(model.columns).toBe(columns);
    expect(model.dragAndDropEnabled).toBe(dragAndDropEnabled);
    expect(model.hideSelectAllOption).toBe(hideSelectAllOption);
    expect(model.numberOfVisibleColumns).toBe(numberOfVisibleColumns);
  });
});

describe('StepperItem', () => {
  it('should create model', () => {
    const model = new StepperItem();

    expect(model).toBeTruthy();
  });

  it('should assign custom values to all properties', () => {
    const children = [{}] as StepperItem[];

    const model = Object.assign(new StepperItem(), {
      id: 'customModal',
      label: 'Custom Label',
      status: 'Default status',
      activeTime: 3,
      holdTime: 3,
      children,
    });

    expect(model).toEqual({
      id: 'customModal',
      label: 'Custom Label',
      status: 'Default status',
      activeTime: 3,
      holdTime: 3,
      children,
    });
  });
});
