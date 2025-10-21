import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService } from '@jsverse/transloco-locale';

import { AssemblyPriceLaborGridColumnDefinition } from './assembly-price-labor-grid-column-definition';

describe('AssemblyPriceLaborGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoLocaleModule],
      providers: [
        AssemblyPriceLaborGridColumnDefinition,
        {
          provide: TranslocoService,
          useValue: {
            translate: () => {
              return '';
            },
          },
        },
        {
          provide: TranslocoLocaleService,
          useValue: {
            getCurrencySymbol: () => {
              return '$';
            },
          },
        },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(AssemblyPriceLaborGridColumnDefinition);

    expect(service).toBeTruthy();
  });

  it(`should provide the labor column`, () => {
    const transloco = TestBed.inject(TranslocoService);
    const expected = {
      alignment: 'right',
      dataField: 'labor',
      caption: 'caption',
      cssClass: 'read-only-cell',
      allowResizing: false,
      allowSorting: false,
      allowReordering: false,
      cellTemplate: 'precisionTwoCell',
      width: '50%',
    };
    transloco.translate = () => 'caption' as any;

    const definitions = TestBed.inject(AssemblyPriceLaborGridColumnDefinition);

    Object.keys(expected).forEach((key) => {
      expect(definitions['labor'][key]).toEqual(expected[key]);
    });
  });

  it(`should provide the price column, default locale`, () => {
    const transloco = TestBed.inject(TranslocoService);
    const expected = {
      alignment: 'right',
      dataField: 'price',
      caption: 'caption ($)',
      cssClass: 'read-only-cell',
      allowResizing: false,
      allowSorting: false,
      allowReordering: false,
      cellTemplate: 'precisionTwoCell',
      width: '50%',
    };
    transloco.translate = () => 'caption' as any;

    const definitions = TestBed.inject(AssemblyPriceLaborGridColumnDefinition);

    Object.keys(expected).forEach((key) => {
      expect(definitions['price'][key]).toEqual(expected[key]);
    });
  });

  it(`should provide the price column, custom locale`, () => {
    const transloco = TestBed.inject(TranslocoService);
    const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
    const translocoLocaleServiceSpy = jest.spyOn(translocoLocaleService, 'getCurrencySymbol').mockReturnValue('@');
    const expected = {
      alignment: 'right',
      dataField: 'price',
      caption: 'caption (@)',
      cssClass: 'read-only-cell',
      allowResizing: false,
      allowSorting: false,
      allowReordering: false,
      cellTemplate: 'precisionTwoCell',
      width: '50%',
    };
    transloco.translate = () => 'caption' as any;

    const definitions = TestBed.inject(AssemblyPriceLaborGridColumnDefinition);

    Object.keys(expected).forEach((key) => {
      expect(definitions['price'][key]).toEqual(expected[key]);
    });
    expect(translocoLocaleServiceSpy).toHaveBeenCalled();
  });
});
