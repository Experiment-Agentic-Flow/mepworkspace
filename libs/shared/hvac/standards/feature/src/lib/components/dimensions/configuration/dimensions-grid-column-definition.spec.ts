import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { DimensionsGridColumnDefinition } from './dimensions-grid-column-definition';
import { MeasurementType, UnitConversionService } from '../../../services/unit-conversion.service';
import { PropertiesConfigurationService } from '../../../services/properties-configuration.service';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { of } from 'rxjs';

jest.mock('lodash/cloneDeep', () => {
  return {
    __esModule: true,
    default: jest.fn(() => {}),
    cloneDeep: jest.fn((options) => options),
  };
});

describe('DimensionsGridColumnDefinition', () => {
  const translocoServiceStub: TranslocoService = <any>{
    translateObject() {
      return {};
    },
    translate(item) {
      return item;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  let definitions: DimensionsGridColumnDefinition;
  const unitConversionServiceStub = <any>{
    isMetric: true,
    convertToDisplay() { return 0.0 },
    getDisplayMinLongSideDimension() { return 25 },
    getDisplayMaxLongSideDimension() { return 9982 },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        SharedUserInterfaceMepGridModule
      ],
      providers: [
        DimensionsGridColumnDefinition,
        PropertiesConfigurationService,
        {
          provide: UnitConversionService,
          useFactory: () => unitConversionServiceStub,
        },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      
      ]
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
        valueChangeEvent: 'keyup',
        showSpinButtons: false,
        onKeyDown: expect.any(Function),
        onPaste: expect.any(Function),
      });
    });

    it('should call keyDownValidator when onKeyDown is triggered', () => {
      const event = {};
      const propertiesConfigS = TestBed.inject(PropertiesConfigurationService);
      jest.spyOn(propertiesConfigS, 'keyDownValidator').mockImplementation(() => { });

      const options = definitions.getDimensionEditorOptions();
      options.onKeyDown(event);

      expect(propertiesConfigS.keyDownValidator).toHaveBeenCalledWith(event);
    });

    it('should call pasteEvent when onPaste is triggered', () => {
      const event = {};
      const propertiesConfigS = TestBed.inject(PropertiesConfigurationService);
      jest.spyOn(propertiesConfigS, 'pasteEvent').mockImplementation(() => { });

      const options = definitions.getDimensionEditorOptions();
      options.onPaste(event);

      expect(propertiesConfigS.pasteEvent).toHaveBeenCalledWith(event, MeasurementType.Length, /\D/g);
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
        onKeyDown: expect.any(Function),
      });
    });

    it('should call keyDownValidator when onKeyDown is triggered', () => {
      const event = {};
      const propertiesConfigS = TestBed.inject(PropertiesConfigurationService);
      jest.spyOn(propertiesConfigS, 'keyDownValidator').mockImplementation(() => { });

      const options = definitions.getLookupEditorOptions();
      options.onKeyDown(event);

      expect(propertiesConfigS.keyDownValidator).toHaveBeenCalledWith(event);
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

});
