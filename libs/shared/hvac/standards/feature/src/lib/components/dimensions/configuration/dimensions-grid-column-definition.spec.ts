import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DimensionsGridColumnDefinition } from './dimensions-grid-column-definition';
import { UnitConversionService } from '../../../services/unit-conversion.service';


describe('DimensionsGridColumnDefinition', () => {
  let definitions: DimensionsGridColumnDefinition;
  const unitConversionServiceStub = <any>{
    isMetric: true,
    convertToDisplay() { return 0.0 },
    getDisplayMinLongSideDimension() { return 25 },
    getDisplayMaxLongSideDimension() { return 9982 },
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
        format: 'fixedPoint',
        mode: 'number',
        min: 0,
        showSpinButtons: false,
        onKeyDown: jasmine.any(Function),
        onPaste: jasmine.any(Function)
      });
    });

    it('should call keyDownValidator when onKeyDown is triggered', () => {
      const event = {};
      spyOn(definitions, 'keyDownValidator');

      const options = definitions.getDimensionEditorOptions();
      options.onKeyDown(event);

      expect(definitions.keyDownValidator).toHaveBeenCalledWith(event);
    });

    it('should call pasteEvent when onPaste is triggered', () => {
      const event = {};
      spyOn(definitions, 'pasteEvent');

      const options = definitions.getDimensionEditorOptions();
      options.onPaste(event);

      expect(definitions.pasteEvent).toHaveBeenCalledWith(event);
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
    it('should prevent keypress propagation for - key', () => {
      const event = {
        event: {
          key: '-',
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

  describe('onDuplicateValidation', () => {
    it('should call the event if event is set', () => {
      definitions.onDimensionColumnDuplicateValidation = (event) => event.returnValue;

      const result = definitions.onDuplicateValidation({ returnValue: false });
      expect(result).toBe(false);
    });

    it('should return true if the event is not set', () => {
      const result = definitions.onDuplicateValidation({ returnValue: false });
      expect(result).toBe(true);
    });
  });

  describe('pasteEvent ', () => {
    let definitions;

    beforeEach(() => {
      definitions = TestBed.inject(DimensionsGridColumnDefinition);
    });

    [{ value: 'p', expectedValue: '0', previousValue: "" }, { value: '12', expectedValue: '112', previousValue: "1" }, { value: '-12', expectedValue: '12', previousValue: "" }].forEach(testCase => {
      it('should prevent keypress propagation for - key', () => {
        const event = {
          event:
          {
            originalEvent: {
              preventDefault() { },

              clipboardData: {

                getData(value: string) { return testCase.value; }
              },
              target: {
                selectionStart: 1,
                value: testCase.previousValue,
                selectionEnd: 2
              }
            }
          }

        };
        spyOn(event.event.originalEvent, "preventDefault");

        definitions.pasteEvent(event);

        expect(event.event.originalEvent.target.value).toBe(testCase.expectedValue);
      });
    });
  });
});
