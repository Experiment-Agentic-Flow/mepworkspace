import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TrimbleContentExplorerGridColumnDefinition } from './trimble-content-explorer-grid-column-definition';
import { TimeFormattedTooltipCellTemplateComponent } from '@hcworkspace/shared/estimating/user-interface/directives';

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
      providers: [TrimbleContentExplorerGridColumnDefinition],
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

    it('should have mepTimeFormattedTooltip cell template', () => {
      const column = getColumnForTest(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          customCellTemplate: {
            templateName: 'mepTimeFormattedTooltip',
            component: TimeFormattedTooltipCellTemplateComponent,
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
