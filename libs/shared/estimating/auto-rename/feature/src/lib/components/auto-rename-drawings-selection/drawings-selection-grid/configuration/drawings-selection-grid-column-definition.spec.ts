import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { DrawingsSelectionGridColumnDefinition } from './drawings-selection-grid-column-definition';
import { featureScopeName } from '../../../../transloco.scope';

describe('DrawingsSelectionGridColumnDefinition', () => {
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
      ],
      providers: [
        DrawingsSelectionGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {
        propertyName: 'name',
        expected: { dataField: 'name', width: '75%' },
      },
      {
        propertyName: 'isCurrentDrawing',
        expected: {
          dataField: 'isActive',
          caption: '',
          width: '25%',
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(DrawingsSelectionGridColumnDefinition);
        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('Display Current Drawing', () => {
    it(`should display 'current drawing' text for active drawing row`, () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs(`${featureScopeName}.autoRenameSelectDrawings.grid.currentDrawing`)
        .and.returnValue('current drawing');
      const definitions = TestBed.inject(DrawingsSelectionGridColumnDefinition);

      expect(definitions.isCurrentDrawing.customizeText({ value: true })).toEqual('current drawing');
    });

    it(`should display empty text for non active drawing row`, () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs(`${featureScopeName}.autoRenameSelectDrawings.grid.currentDrawing`)
        .and.returnValue('current drawing');
      const definitions = TestBed.inject(DrawingsSelectionGridColumnDefinition);

      expect(definitions.isCurrentDrawing.customizeText({ value: false })).toEqual('');
    });
  });
});
