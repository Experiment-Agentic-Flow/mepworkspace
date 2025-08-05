import { TestBed } from '@angular/core/testing';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockModule } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ScalesService } from '../../../services/scales.service';
import { PreviousDrawingsGridColumnDefinition } from './previous-drawings-grid-column-definition';

describe('PreviousDrawingsGridColumnDefinition', () => {
  beforeEach(() => {
    const scalesServiceStub = {
      scales$: of([]),
    };
    const drawingsServiceStub = {
      drawingNameExists() {},
    };
    const drawingsFacadeStub = {
      allDrawings$: EMPTY,
      allActiveAndInactiveDrawings$: EMPTY,
    };

    TestBed.configureTestingModule({
      imports: [
        MockModule(NgSelectModule),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        PreviousDrawingsGridColumnDefinition,
        { provide: ScalesService, useFactory: () => scalesServiceStub },
        { provide: DrawingsService, useFactory: () => drawingsServiceStub },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
      ],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {
        propertyName: 'highlighter',
        expected: { dataField: 'highlighter', dataType: 'string', cssClass: 'read-only-cell', width: '1%' },
      },
      {
        propertyName: 'blank1',
        expected: { dataField: 'blank1', dataType: 'string', cssClass: 'read-only-cell', width: '15%' },
      },
      {
        propertyName: 'numberText',
        expected: {
          dataField: 'numberText',
          alignment: 'left',
          allowSorting: true,
          cssClass: 'read-only-cell',
          width: '6%',
        },
      },
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
          alignment: 'left',
          allowSorting: true,
          cssClass: 'read-only-cell',
          width: '15%',
        },
      },
      {
        propertyName: 'versionText',
        expected: {
          dataField: 'versionText',
          allowSorting: true,
          cssClass: 'read-only-cell',
          width: '6%',
          sortOrder: 'desc',
        },
      },
      {
        propertyName: 'blank2',
        expected: { dataField: 'blank2', dataType: 'string', cssClass: 'read-only-cell', width: '18%' },
      },
      {
        propertyName: 'scale',
        expected: {
          dataField: 'scaleId',
          alignment: 'left',
          showEditorAlways: false,
          cssClass: 'editable-dropdown-cell',
          width: '10%',
        },
      },
      {
        propertyName: 'uploaded',
        expected: {
          dataField: 'createdDate',
          alignment: 'left',
          cssClass: 'read-only-cell',
          dataType: 'date',
          width: '8%',
        },
      },
      {
        propertyName: 'blank3',
        expected: { dataField: 'blank3', dataType: 'string', cssClass: 'read-only-cell', width: '5%' },
      },
      {
        propertyName: 'downloadPreviousVersion',
        expected: {
          dataField: 'downloadPreviousVersion',
          cssClass: 'read-only-cell',
          width: '11%',
        },
      },
      {
        propertyName: 'blank4',
        expected: { dataField: 'blank4', dataType: 'string', cssClass: 'read-only-cell', width: '1%' },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(PreviousDrawingsGridColumnDefinition);
        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('NumberText calculateCellValue', () => {
    it(`should show first 250 characters if numberText exceeds 250 characters`, () => {
      const definitions = TestBed.inject(PreviousDrawingsGridColumnDefinition);
      const langLengthText =
        'This is a free online calculator which counts the number of characters or letters in a text, useful for your tweets on Twitter, as well as a multitude of other applications This is a free online calculator which counts the number of characters or test';

      expect(definitions.numberText.calculateCellValue({ numberText: langLengthText })).not.toEqual(langLengthText);
    });

    it(`should show numberText if numberText not exceeds 250 characters`, () => {
      const definitions = TestBed.inject(PreviousDrawingsGridColumnDefinition);

      expect(definitions.numberText.calculateCellValue({ numberText: 'Test' })).toEqual('Test');
    });

    it(`should check rowData have numberText property`, () => {
      const definitions = TestBed.inject(PreviousDrawingsGridColumnDefinition);

      expect(definitions.numberText.calculateCellValue({ status: '' })).toBeUndefined();
    });
  });

  describe('Name calculateCellValue', () => {
    it(`should show first 250 characters if name exceeds 250 characters`, () => {
      const definitions = TestBed.inject(PreviousDrawingsGridColumnDefinition);
      const langLengthText =
        'This is a free online calculator which counts the number of characters or letters in a text, useful for your tweets on Twitter, as well as a multitude of other applications This is a free online calculator which counts the number of characters or test';

      expect(definitions.name.calculateCellValue({ name: langLengthText })).not.toEqual(langLengthText);
    });

    it(`should show name if name not exceeds 250 characters`, () => {
      const definitions = TestBed.inject(PreviousDrawingsGridColumnDefinition);

      expect(definitions.name.calculateCellValue({ name: 'Test' })).toEqual('Test');
    });

    it(`should check rowData have name property`, () => {
      const definitions = TestBed.inject(PreviousDrawingsGridColumnDefinition);

      expect(definitions.name.calculateCellValue({ status: '' })).toBeUndefined();
    });
  });

  describe('VersionText calculateCellValue', () => {
    it(`should set to the version number preceded by a v or equivalent for the locale if version text is null`, () => {
      const definitions = TestBed.inject(PreviousDrawingsGridColumnDefinition);
      jest.spyOn(definitions, 'formatVersionText');

      var result = definitions.versionText.calculateCellValue({ versionText: null, versionNumber: 5 });

      expect(result).toEqual('drawingsFeature.newDrawingList.versionTextFormat');
      expect(definitions.formatVersionText).toHaveBeenCalledWith(5);
    });

    it(`should set to the version number to 1 preceded by a v or equivalent for the locale if version text and version number are null`, () => {
      const definitions = TestBed.inject(PreviousDrawingsGridColumnDefinition);
      jest.spyOn(definitions, 'formatVersionText');

      var result = definitions.versionText.calculateCellValue({ versionText: null, versionNumber: null });

      expect(result).toEqual('drawingsFeature.newDrawingList.versionTextFormat');
      expect(definitions.formatVersionText).toHaveBeenCalledWith(1);
    });

    it(`should set to the version text if not null`, () => {
      const definitions = TestBed.inject(PreviousDrawingsGridColumnDefinition);

      expect(definitions.versionText.calculateCellValue({ versionText: 'testV8', versionNumber: 5 })).toEqual('testV8');
    });
  });

  describe('scale', () => {
    describe('customizeText', () => {
      it('should return cell text if defined', () => {
        const cellInfo = {
          valueText: 'test-value-text',
        };

        const subject = TestBed.inject(PreviousDrawingsGridColumnDefinition);
        const result = subject.scale.customizeText(cellInfo);

        expect(result).toBe('test-value-text');
      });

      it('should return "No Scale Selected" if cell text is not defined', () => {
        const cellInfo = {
          valueText: undefined,
        };

        const subject = TestBed.inject(PreviousDrawingsGridColumnDefinition);
        const result = subject.scale.customizeText(cellInfo);

        expect(result).toBe('drawingsFeature.newDrawingList.noScaleSelected');
      });
    });
  });

  describe('validateUniqueName', () => {
    it('should pass validation if the current drawing name not exist in drawings list', () => {
      const eventArg = <any>{
        data: <any>{ id: 'test' },
        value: 'test-data',
      };

      const definitions = TestBed.inject(PreviousDrawingsGridColumnDefinition);
      definitions.drawings = <any>[{ id: 'test', name: 'test-data' }];
      const result = definitions.validateUniqueName(eventArg);
      expect(result).toBeTruthy();
    });

    it('should fail validation if the current drawing name already exist', () => {
      const definitions = TestBed.inject(PreviousDrawingsGridColumnDefinition);
      definitions.drawings = <any>[
        { id: 'test', name: 'test-data' },
        { id: 'test1', name: 'test-data1' },
      ];
      const eventArg = <any>{
        data: <any>{ id: 'test' },
        value: 'test-data',
      };

      definitions.validateUniqueName(eventArg);
      const eventArg2 = <any>{
        data: <any>{ id: 'test', estimateId: '123' },
        value: 'test-data1',
      };
      const drawingsService = TestBed.inject(DrawingsService);

      const spy = jest.spyOn(drawingsService, 'drawingNameExists').mockReturnValue(of(true));
      definitions.validateUniqueName(eventArg2);

      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it(`should set isAlive to false on ngOnDestroy`, () => {
    const definitions = TestBed.inject(PreviousDrawingsGridColumnDefinition);
    definitions.ngOnDestroy();
    expect(definitions.isAlive).toBeFalsy();
  });
});
