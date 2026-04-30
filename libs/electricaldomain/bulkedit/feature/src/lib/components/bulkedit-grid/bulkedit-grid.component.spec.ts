import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BulkEditGridComponent } from './bulkedit-grid.component';
import { BulkEditGridOptions } from '@hcworkspace/electricaldomain/bulkedit/data-access';

describe('BulkEditGridComponent', () => {
  let component: BulkEditGridComponent;
  let fixture: ComponentFixture<BulkEditGridComponent>;
  let onGridEditorPreparing: jest.Mock;
  let gridOptions: BulkEditGridOptions;

  beforeEach(async () => {
    onGridEditorPreparing = jest.fn();
    gridOptions = {
      keyExpr: 'id',
      columns: [],
      onEditorPreparing: onGridEditorPreparing,
    };

    await TestBed.configureTestingModule({
      imports: [BulkEditGridComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BulkEditGridComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('dataSource', []);
    fixture.componentRef.setInput('gridOptions', gridOptions);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should convert lookup filterRow editor to searchable text input', () => {
    const originalOnValueChanged = jest.fn();
    const setValue = jest.fn();
    const outputSpy = jest.spyOn(component.onEditorPreparing, 'emit');
    const event: any = {
      parentType: 'filterRow',
      lookup: {},
      editorName: 'dxSelectBox',
      editorOptions: {
        placeholder: 'Cable Type',
        onValueChanged: originalOnValueChanged,
      },
      setValue,
    };

    component.handleEditorPreparing(event);

    expect(event.editorName).toBe('dxTextBox');
    expect(event.editorOptions.mode).toBe('search');
    expect(event.editorOptions.valueChangeEvent).toBe('keyup');
    expect(typeof event.editorOptions.onValueChanged).toBe('function');

    const args = { value: 'abc' };
    event.editorOptions.onValueChanged(args);
    expect(setValue).toHaveBeenCalledWith('abc');
    expect(originalOnValueChanged).toHaveBeenCalledWith(args);

    expect(onGridEditorPreparing).toHaveBeenCalledWith(event);
    expect(outputSpy).toHaveBeenCalledWith(event);
  });

  it('should not convert non-filterRow editors and still emit callbacks', () => {
    const outputSpy = jest.spyOn(component.onEditorPreparing, 'emit');
    const event: any = {
      parentType: 'dataRow',
      lookup: {},
      editorName: 'dxSelectBox',
      editorOptions: {
        placeholder: 'Data row editor',
      },
    };

    component.handleEditorPreparing(event);

    expect(event.editorName).toBe('dxSelectBox');
    expect(event.editorOptions.mode).toBeUndefined();
    expect(onGridEditorPreparing).toHaveBeenCalledWith(event);
    expect(outputSpy).toHaveBeenCalledWith(event);
  });

  it('should not convert filterRow editor when lookup metadata is missing', () => {
    const outputSpy = jest.spyOn(component.onEditorPreparing, 'emit');
    const event: any = {
      parentType: 'filterRow',
      editorName: 'dxTextBox',
      editorOptions: {
        placeholder: 'No lookup editor',
      },
    };

    component.handleEditorPreparing(event);

    expect(event.editorName).toBe('dxTextBox');
    expect(event.editorOptions.mode).toBeUndefined();
    expect(onGridEditorPreparing).toHaveBeenCalledWith(event);
    expect(outputSpy).toHaveBeenCalledWith(event);
  });
});
