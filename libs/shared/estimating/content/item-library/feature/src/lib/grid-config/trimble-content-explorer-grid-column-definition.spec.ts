import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TrimbleContentExplorerGridColumnDefinition } from './trimble-content-explorer-grid-column-definition';
import { LaborHoursCellTemplateComponent } from '@hcworkspace/shared/estimating/user-interface/content';
import { provideTranslocoLocale, TranslocoLocaleService } from '@jsverse/transloco-locale';

describe('TrimbleContentExplorerGridColumnDefinition', () => {
  let subject: TrimbleContentExplorerGridColumnDefinition;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        TrimbleContentExplorerGridColumnDefinition,
        provideTranslocoLocale(),
      ],
    });

    subject = TestBed.inject(TrimbleContentExplorerGridColumnDefinition);
  });

  const getColumnForTest = (dataField: string) => {
    return subject.getColumns().find((col) => col.dataField === dataField);
  };

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should provide columns with correct data fields', () => {
    const columns = subject.getColumns();
    const expectedDataFields = ['discountMultiplier', 'netPrice', 'customLabor', 'laborQuantity'];
    const actualDataFields = columns.map((c) => c.dataField);

    expect(actualDataFields).toEqual(expect.arrayContaining(expectedDataFields));
  });

  describe('DiscountMultiplier', () => {
    const descriptionField = 'discountMultiplier';

    it('should have a translated caption', () => {
      const column = getColumnForTest(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.trimbleContentExplorer.gridColumns.discountMultiplier',
        })
      );
    });

    it('should be editable', () => {
      const column = getColumnForTest(descriptionField);
      expect(column.allowEditing).toBeTruthy();
    });

    it('should be number', () => {
      const column = getColumnForTest(descriptionField);
      expect(column.dataType).toEqual('number');
    });

    it('should show values with 3 decimals', () => {
      const column = getColumnForTest(descriptionField);
      expect(column.cellTemplate).toEqual('precisionThreeCell');
    });

    it('should have validation rules with translated message', () => {
      const column = getColumnForTest(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          validationRules: [
            {
              min: 0.0,
              max: 10.0,
              message: 'itemLibrary.trimbleContentExplorer.gridColumns.discountMultiplierGreater',
              type: 'range',
            },
          ],
        })
      );
    });

    it('should have editor options', () => {
      const column = getColumnForTest(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          editorOptions: {
            format: '#0.000',
            step: 0,
            showClearButton: true,
          },
        })
      );
    });
  });

  describe('NetPrice', () => {
    const descriptionField = 'netPrice';

    it('should have a translated caption', () => {
      const column = getColumnForTest(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.trimbleContentExplorer.gridColumns.netPrice',
        })
      );
    });

    it('should be editable', () => {
      const column = getColumnForTest(descriptionField);
      expect(column.allowEditing).toBeTruthy();
    });

    it('should be number', () => {
      const column = getColumnForTest(descriptionField);
      expect(column.dataType).toEqual('number');
    });

    it('should have set headerCellTemplate to currencyHeaderCell', () => {
      const column = getColumnForTest(descriptionField);
      expect(column.headerCellTemplate).toEqual('currencyHeaderCell');
    });

    it('should show values with 3 decimals', () => {
      const column = getColumnForTest(descriptionField);
      expect(column.cellTemplate).toEqual('precisionTwoCell');
    });

    it('should have validation rules with translated message', () => {
      const column = getColumnForTest(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          validationRules: [
            {
              min: 0.0,
              message: 'itemLibrary.trimbleContentExplorer.gridColumns.netPriceGreater',
              type: 'range',
            },
            {
              type: 'custom',
              reevaluate: true,
              validationCallback: expect.any(Function),
            },
          ],
        })
      );
    });

    it('should have editor options', () => {
      const column = getColumnForTest(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          editorOptions: {
            format: '#0.00',
            step: 0,
            showClearButton: true,
          },
        })
      );
    });
  });

  describe('net price Range validation', () => {
    it('should reject net price values above the derived discount multiplier cap', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const translocoLocaleService = TestBed.inject(TranslocoLocaleService);

      jest.spyOn(translocoLocaleService, 'localizeNumber').mockReturnValue('40.00' as any);
      const translateSpy = jest.spyOn(translocoService, 'translate').mockImplementation((key, params) => {
        if (key === 'itemLibrary.trimbleContentExplorer.gridColumns.netPriceDiscountMultiplierRange') {
          return `max=${(params as any)?.maxNetPrice}` as any;
        }
        return key as any;
      });

      const validationRule = subject.netPrice.validationRules[1];
      const rule = { message: '' };

      const isValid = validationRule.validationCallback({
        value: 41,
        data: { unitPrice: 4 },
        rule,
      });

      expect(isValid).toBe(false);
      expect(translateSpy).toHaveBeenCalledWith(
        'itemLibrary.trimbleContentExplorer.gridColumns.netPriceDiscountMultiplierRange',
        { maxNetPrice: '40.00' }
      );
      expect(rule.message).toBe('max=40.00');
    });

    it('should accept net price values within the derived discount multiplier cap', () => {
      const validationRule = subject.netPrice.validationRules[1];
      const rule = { message: '' };

      const isValid = validationRule.validationCallback({
        value: 39,
        data: { unitPrice: 4 },
        rule,
      });

      expect(isValid).toBe(true);
    });

    it('should skip the discount multiplier range validation when unit price is zero', () => {
      const validationRule = subject.netPrice.validationRules[1];
      const rule = { message: '' };

      const isValid = validationRule.validationCallback({
        value: 41,
        data: { unitPrice: 0 },
        rule,
      });

      expect(isValid).toBe(true);
    });
  });

  describe('CustomLabor', () => {
    const descriptionField = 'customLabor';

    it('should have a translated caption', () => {
      const column = getColumnForTest(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.trimbleContentExplorer.gridColumns.customLabor',
        })
      );
    });

    it('should be editable', () => {
      const column = getColumnForTest(descriptionField);
      expect(column.allowEditing).toBeTruthy();
    });

    it('should have LaborHoursCellTemplateComponent cell template', () => {
      const column = getColumnForTest(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          customCellTemplate: {
            templateName: 'mepLaborHoursCell',
            component: LaborHoursCellTemplateComponent,
          },
        })
      );
    });

    it('should be number', () => {
      const column = getColumnForTest(descriptionField);
      expect(column.dataType).toEqual('number');
    });

    it('should have validation rules with translated message', () => {
      const column = getColumnForTest(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          validationRules: [
            {
              min: 0.0,
              message: 'itemLibrary.trimbleContentExplorer.gridColumns.laborGreater',
              type: 'range',
            },
          ],
        })
      );
    });

    it('should have editor options', () => {
      const column = getColumnForTest(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          editorOptions: {
            format: '#0.000',
            step: 0,
            showClearButton: true,
          },
        })
      );
    });
  });

  describe('LaborUnit', () => {
    const descriptionField = 'laborQuantity';

    it('should have a translated caption', () => {
      const column = getColumnForTest(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.trimbleContentExplorer.gridColumns.laborUnit',
        })
      );
    });

    it('should not be editable', () => {
      const column = getColumnForTest(descriptionField);
      expect(column.allowEditing).toBeFalsy();
    });

    it('should show values with 3 decimals', () => {
      const column = getColumnForTest(descriptionField);
      expect(column.cellTemplate).toEqual('precisionThreeCell');
    });
  });
});
