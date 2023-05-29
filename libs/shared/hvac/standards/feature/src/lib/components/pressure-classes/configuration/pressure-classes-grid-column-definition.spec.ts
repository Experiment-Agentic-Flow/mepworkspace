import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { PressureClassesGridColumnDefinition } from './pressure-classes-grid-column-definition';

describe('PressureClassesGridColumnDefinition', () => {
  let definitions: PressureClassesGridColumnDefinition;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [PressureClassesGridColumnDefinition],
    });
    definitions = TestBed.inject(PressureClassesGridColumnDefinition);

  });

  it('should create', () => {
    expect(definitions).toBeTruthy();
  });

  describe('gauge', () => {
    it('should get the value from rowData.gauge', () => {
      const gauge = '16';

      expect(definitions['gauge'].calculateCellValue({ gauge })).toEqual(gauge);
    });
  });

  describe('getDefaultEditorOptions', () => {
    it('should return default editor options', () => {
      const options = definitions.getDefaultEditorOptions();
      expect(options).toEqual({
        elementAttr: { class: 'right-align' },
        inputAttr: { class: 'right-align' }
      });
    });
  });

  describe('getDimensionEditorOptions', () => {
    it('should return dimension editor options', () => {
      const options = definitions.getDimensionEditorOptions();
      expect(options).toEqual({
        elementAttr: { class: 'right-align' },
        inputAttr: { class: 'right-align' },
        format: '###0',
        pattern: '\d*',
        max: 1000,
        min: 1,
        showSpinButtons: false,
        onKeyDown: jasmine.any(Function),
        onEditorPreparing: jasmine.any(Function)
      });
    });

    it('should call dimensionKeyDown when onKeyDown is triggered', () => {
      const event = {};
      spyOn(definitions, 'dimensionKeyDown');

      const options = definitions.getDimensionEditorOptions();
      options.onKeyDown(event);

      expect(definitions.dimensionKeyDown).toHaveBeenCalledWith(event);
    });

    it('should call dimensionEditorPreparing when onEditorPreparing is triggered', () => {
      const event = {};
      spyOn(definitions, 'dimensionEditorPreparing');

      const options = definitions.getDimensionEditorOptions();
      options.onEditorPreparing(event);

      expect(definitions.dimensionEditorPreparing).toHaveBeenCalledWith(event);
    });
  });

  describe('getLookupEditorOptions', () => {
    it('should return lookup editor options', () => {
      const options = definitions.getLookupEditorOptions();
      expect(options).toEqual({
        elementAttr: { class: 'right-align' },
        inputAttr: { class: 'right-align' },
        showDataBeforeSearch: true,
        searchTimeout: 0,
        placeholder: ''
      });
    });
  });

  describe('dimensionKeyDown', () => {
    it('should prevent keypress propagation for non-numeric keys', () => {
      const event = {
        event: {
          key: 'a',
          preventDefault: jasmine.createSpy('preventDefault')
        }
      };
      definitions.dimensionKeyDown(event);
      expect(event.event.preventDefault).toHaveBeenCalled();
    });

    it('should not prevent keypress propagation for numeric keys', () => {
      const event = {
        event: {
          key: '1',
          preventDefault: jasmine.createSpy('preventDefault')
        }
      };
      definitions.dimensionKeyDown(event);
      expect(event.event.preventDefault).not.toHaveBeenCalled();
    });

    it('should not prevent keypress propagation for system keys', () => {
      const event = {
        event: {
          key: 'Enter',
          preventDefault: jasmine.createSpy('preventDefault')
        }
      };
      definitions.dimensionKeyDown(event);
      expect(event.event.preventDefault).not.toHaveBeenCalled();
    });
  });

  describe('dimensionEditorPreparing', () => {
    it('should modify value changed event to disallow saving empty cells', () => {
      const event = {
        editorOptions: {
          onValueChanged: jasmine.createSpy('onValueChanged')
        }
      };
      definitions.dimensionEditorPreparing(event);
      expect(event.editorOptions.onValueChanged).toEqual(jasmine.any(Function));

      // Simulate the value changed event
      const e = { value: null, component: { option: jasmine.createSpy('option') } };
      event.editorOptions.onValueChanged(e);

      expect(e.component.option).toHaveBeenCalledWith('value', 1);
    });
  });
});
