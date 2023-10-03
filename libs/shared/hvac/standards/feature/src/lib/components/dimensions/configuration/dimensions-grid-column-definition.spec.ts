import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DimensionsGridColumnDefinition } from './dimensions-grid-column-definition';
import { MeasurementType, UnitConversionService } from '../../../services/unit-conversion.service';
import { Shape } from '@hcworkspace/shared/hvac/standards/model';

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

  describe('get dimension', () => {
    it('should get the column options for the dimension column', () => {
      // TODO - this is just for coverage ATM
      unitConversionServiceStub.isMetric = false;
      definitions.shape = Shape.Round;

      let dim = definitions.dimension;
    });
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
        pattern: '[^-]+',
        showSpinButtons: false,
        onKeyDown: jasmine.any(Function),        
      });
    });

    it('should call keyDownValidator when onKeyDown is triggered', () => {
      const event = {};
      spyOn(definitions, 'keyDownValidator');

      const options = definitions.getDimensionEditorOptions();
      options.onKeyDown(event);

      expect(definitions.keyDownValidator).toHaveBeenCalledWith(event);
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
});
