import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { IntegratedDistributorsGridConfig } from './integrated-distributors-grid-config';
import { TranslocoService } from '@jsverse/transloco';
import { IntegratedDistributorsGridColumnDefinition } from './integrated-distributors-grid-column-definition';
import { TestBed } from '@angular/core/testing';
import { DatePipe } from '@angular/common';

describe('IntegratedDistributorsGridConfig', () => {
  let service: IntegratedDistributorsGridConfig;
  let authenticateApiMock: jest.Mocked<AuthenticateApi>;
  let translocoServiceMock: jest.Mocked<TranslocoService>;
  let columnDefinitionsMock: jest.Mocked<IntegratedDistributorsGridColumnDefinition>;

  const mockUserId = 'user-123';

  const mockColumns = [
    {
      dataField: 'isIntegratedForPricing',
      customCellTemplate: { templateName: 'badgeCellTemplate' },
    },
    {
      dataField: 'itemConfigurationLastProcessedDateTimeUtc',
      customCellTemplate: { templateName: 'dateTimeCellTemplate' },
    },
    {
      dataField: 'directConnectUrl',
      customCellTemplate: { templateName: 'urlCellTemplate' },
    },
    {
      dataField: 'companyName',
    },
  ];

  beforeEach(() => {
    authenticateApiMock = {
      userId: jest.fn().mockReturnValue(mockUserId),
    } as any;

    translocoServiceMock = {
      translate: jest.fn().mockImplementation((key) => `translated-${key}`),
    } as any;

    columnDefinitionsMock = {
      getGridColumns: jest.fn().mockReturnValue(mockColumns),
    } as any;

    TestBed.configureTestingModule({
      providers: [
        IntegratedDistributorsGridConfig,
        { provide: AuthenticateApi, useValue: authenticateApiMock },
        { provide: TranslocoService, useValue: translocoServiceMock },
        { provide: IntegratedDistributorsGridColumnDefinition, useValue: columnDefinitionsMock },
      ],
    });

    service = TestBed.inject(IntegratedDistributorsGridConfig);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getCustomCellDisplayValue', () => {
    [
      { value: true, translation: 'True' },
      { value: false, translation: 'False' },
    ].forEach((cell) => {
      it(`should return translated ${cell.translation} text for badgeCellTemplate when value is ${cell.value}`, () => {
        const translateSpy = jest.spyOn(translocoServiceMock, 'translate');
        const gridCell = { value: cell.value, column: { dataField: 'isIntegratedForPricing' } };
        const result = service.getCustomCellDisplayValue(gridCell);

        expect(translateSpy).toHaveBeenCalledWith(`integratedDistributors.grid.cell${cell.translation}`);
        expect(result).toBe(`translated-integratedDistributors.grid.cell${cell.translation}`);
      });
    });

    it(`should return raw value text for badgeCellTemplate when value is not a boolean`, () => {
      const translateSpy = jest.spyOn(translocoServiceMock, 'translate');
      const gridCell = { value: 'string', column: { dataField: 'isIntegratedForPricing' } };
      const result = service.getCustomCellDisplayValue(gridCell);

      expect(translateSpy).toHaveBeenCalledTimes(0);
      expect(result).toBe('string');
    });

    it('should format date correctly for dateTimeCellTemplate', () => {
      const datePipe = new DatePipe('en-US');
      const rawDateTime = '2024-03-20T10:30:00';
      const expectedLocalDateTime = datePipe.transform(rawDateTime + 'Z', 'MM/dd/yyyy HH:mm');
      const cell = { value: rawDateTime, column: { dataField: 'itemConfigurationLastProcessedDateTimeUtc' } };

      const result = service.getCustomCellDisplayValue(cell);

      expect(result).toBe(expectedLocalDateTime);
    });

    [null, undefined].forEach((value) => {
      it(`should return "N/A" for dateTimeCellTemplate when value is ${value}`, () => {
        const cell = { value: value, column: { dataField: 'itemConfigurationLastProcessedDateTimeUtc' } };
        const result = service.getCustomCellDisplayValue(cell);

        expect(result).toBe('N/A');
      });
    });

    it('should return the url for urlCellTemplate', () => {
      const url = 'https://example.com';
      const cell = { value: url, column: { dataField: 'directConnectUrl' } };

      const result = service.getCustomCellDisplayValue(cell);

      expect(result).toBe(url);
    });

    [null, undefined].forEach((value) => {
      it(`should return "N/A" for urlCellTemplate when value is ${value}`, () => {
        const cell = { value: value, column: { dataField: 'directConnectUrl' } };
        const result = service.getCustomCellDisplayValue(cell);

        expect(result).toBe('N/A');
      });
    });

    it('should return the raw value for other templates', () => {
      const value = 'Test Company';
      const cell = { value: value, column: { dataField: 'companyName' } };

      const result = service.getCustomCellDisplayValue(cell);

      expect(result).toBe(value);
    });

    it(`should return the raw value when the column is not found`, () => {
      const cellValue = 'Test Value';
      const cell = { value: cellValue, column: { dataField: 'notFound' } };

      const result = service.getCustomCellDisplayValue(cell);

      expect(result).toBe(cellValue);
    });
  });

  describe('getGridOptions', () => {
    it('should have the correct number of columns', () => {
      const options = service.getGridOptions();

      expect(options.columns).toHaveLength(4);
      expect(options.columns).toEqual(mockColumns);
    });

    it('should configure state storing with the correct user-specific key', () => {
      const options = service.getGridOptions();
      const expectedKey = `integrated-distributors-grid-state-${mockUserId}`;

      expect(options.stateStoring).toMatchObject({
        enabled: true,
        type: 'custom',
        storageKey: expectedKey,
      });
    });

    it('should have correct UI settings (paging, height, scrolling)', () => {
      const options = service.getGridOptions();

      expect(options.paging?.enabled).toBe(false);
      expect(options.height).toBe('33vh');
      expect(options.scrolling?.showScrollbar).toBe('onHover');
      expect(options.editing?.mode).toBe('cell');
    });
  });
});
