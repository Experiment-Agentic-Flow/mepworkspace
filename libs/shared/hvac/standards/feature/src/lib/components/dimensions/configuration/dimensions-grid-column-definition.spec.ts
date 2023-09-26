import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DimensionsGridColumnDefinition } from './dimensions-grid-column-definition';
import { MeasurementType, UnitConversionService } from '../../../services/unit-conversion.service';

describe('DimensionsGridColumnDefinition', () => {
  let definitions: DimensionsGridColumnDefinition;
  const unitConversionServiceStub = <any>{
    isMetric: true,
    convertToDisplay() { return 0.0 },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        DimensionsGridColumnDefinition,
        {
          provide: UnitConversionService, 
          useFactory: () => unitConversionServiceStub,
        }]
    });
    definitions = TestBed.inject(DimensionsGridColumnDefinition);

  });

  it('should create', () => {
    expect(definitions).toBeTruthy();
  });

  describe('gaugeLabel', () => {
    it('should get the value from rowData.gauge', () => {
      const gaugeLabel = '16';

      expect(definitions['gauge'].calculateCellValue({ gaugeLabel })).toEqual(gaugeLabel);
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
        onEditorPreparing: jasmine.any(Function),
        onInitialized: jasmine.any(Function)
      });
    });

    it(`should configure the dimension caption `, () => {
      const definitions = TestBed.inject(DimensionsGridColumnDefinition);
      definitions.shape = "Round";

      spyOn(definitions, "updateInitialValue");
      definitions.dimension.editorOptions.onInitialized();

      expect(definitions.updateInitialValue).toHaveBeenCalledTimes(1);
    });

    it('should call keyDownValidator when onKeyDown is triggered', () => {
      const event = {};
      spyOn(definitions, 'keyDownValidator');

      const options = definitions.getDimensionEditorOptions();
      options.onKeyDown(event);

      expect(definitions.keyDownValidator).toHaveBeenCalledWith(event);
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
        placeholder: '',
        onKeyDown: jasmine.any(Function)
      });
    });

    it('should call keyDownValidator when onKeyDown is triggered', () => {
      const event = {};
      spyOn(definitions, 'keyDownValidator');

      const options = definitions.getLookupEditorOptions();
      options.onKeyDown(event);

      expect(definitions.keyDownValidator).toHaveBeenCalledWith(event);
    });
  });

  describe('keyDownValidator', () => {
    it('should prevent keypress propagation for non-numeric keys', () => {
      const event = {
        event: {
          key: 'a',
          preventDefault: jasmine.createSpy('preventDefault')
        }
      };
      definitions.keyDownValidator(event);
      expect(event.event.preventDefault).toHaveBeenCalled();
    });

    it('should not prevent keypress propagation for numeric keys', () => {
      const event = {
        event: {
          key: '1',
          preventDefault: jasmine.createSpy('preventDefault')
        }
      };
      definitions.keyDownValidator(event);
      expect(event.event.preventDefault).not.toHaveBeenCalled();
    });

    it('should not prevent keypress propagation for system keys', () => {
      const event = {
        event: {
          key: 'Enter',
          preventDefault: jasmine.createSpy('preventDefault')
        }
      };
      definitions.keyDownValidator(event);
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

  describe('updateInitialLongSideDimension', () => {
    let definitions;
    let event;

    beforeEach(() => {
      definitions = TestBed.inject(DimensionsGridColumnDefinition);

    });
    it(`should return '3.12358' given 3.123576666686`, () => {
      const inputValue = '3.123576666686';
      const expectedValue = '3.12358';
      event = {
        component: {
          option(value: string, value2?: number): string {
            return inputValue;
          }
        }
      };

      spyOn(event.component, "option").and.callThrough();
      spyOn(unitConversionServiceStub, "convertToDisplay").and.returnValue(expectedValue);
      definitions.updateInitialValue(event, MeasurementType.Length);

      expect(event.component.option).toHaveBeenCalledWith('value')
      expect(event.component.option).toHaveBeenCalledWith('value', expectedValue)
    });
  });
});
