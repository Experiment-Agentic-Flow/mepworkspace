import { TestBed } from '@angular/core/testing';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { ValidationCallbackData } from 'devextreme/common';
import { MockModule, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ScalesService } from '../../../services/scales.service';
import { PreviousDrawingsGridColumnDefinition } from './previous-drawings-grid-column-definition';

describe('PreviousDrawingsGridColumnDefinition', () => {
  let drawingsService: DrawingsService;
  let scalesService: ScalesService;
  let drawingsFacade: DrawingsFacade;

  beforeEach(() => {
    drawingsFacade = MockService(DrawingsFacade, {
      allActiveAndInactiveDrawings$: EMPTY,
    });

    drawingsService = MockService(DrawingsService, {
      drawingNameAndNumberExists: jest.fn().mockReturnValue(of(true)),
    });

    scalesService = MockService(ScalesService, {
      scales$: EMPTY,
    });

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
        { provide: ScalesService, useValue: scalesService },
        { provide: DrawingsService, useValue: drawingsService },
        { provide: DrawingsFacade, useValue: drawingsFacade },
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
    it('should pass validation if the current drawing name is the same as the existing drawing name', async () => {
      drawingsFacade.allActiveAndInactiveDrawings$ = of([
        { id: 'drawing-id', name: 'test-data', numberText: 'test-number' } as Drawing,
        { id: 'drawing-id1', name: 'test-data1', numberText: 'test-number1' } as Drawing,
      ]);
      const eventArg = {
        data: { id: 'drawing-id', estimateId: '123' },
        column: {
          dataField: 'name',
        },
        value: 'test-data',
      } as ValidationCallbackData;
      const definitions = TestBed.inject(PreviousDrawingsGridColumnDefinition);
      const result = await definitions.validateUniqueName(eventArg);
      expect(result).toBeTruthy();

      expect(drawingsService.drawingNameAndNumberExists).not.toHaveBeenCalled();
    });

    it('should pass validation if the current drawing number text is the same as the existing drawing number text', async () => {
      drawingsFacade.allActiveAndInactiveDrawings$ = of([
        { id: 'drawing-id', numberText: 'test-data' } as Drawing,
        { id: 'drawing-id1', numberText: 'test-data1' } as Drawing,
      ]);

      const eventArg = {
        data: { id: 'drawing-id', estimateId: '123' },
        column: {
          dataField: 'numberText',
        },
        value: 'test-data',
      } as ValidationCallbackData;

      const definitions = TestBed.inject(PreviousDrawingsGridColumnDefinition);
      const result = await definitions.validateUniqueName(eventArg);
      expect(result).toBeTruthy();

      expect(drawingsService.drawingNameAndNumberExists).not.toHaveBeenCalled();
    });

    it('should fail validation if the current drawing name and number text already exist for estimate', async () => {
      drawingsFacade.allActiveAndInactiveDrawings$ = of([
        { id: 'drawing-id', name: 'test-data', numberText: 'test-number' } as Drawing,
        { id: 'drawing-id1', name: 'test-data1', numberText: 'test-number1' } as Drawing,
      ]);

      const eventArg = {
        data: { id: 'drawing-id', estimateId: '123' },
        column: {
          dataField: 'name',
        },
        value: 'new drawing name',
      } as ValidationCallbackData;

      const spy = jest.spyOn(drawingsService, 'drawingNameAndNumberExists').mockReturnValue(of(true));

      const definitions = TestBed.inject(PreviousDrawingsGridColumnDefinition);

      const result = await definitions.validateUniqueName(eventArg);
      expect(result).toBeFalsy();

      expect(spy).toHaveBeenCalledExactlyOnceWith('123', 'drawing-id', 'new drawing name', undefined);
    });
  });

  it(`should set isAlive to false on ngOnDestroy`, () => {
    const definitions = TestBed.inject(PreviousDrawingsGridColumnDefinition);
    definitions.ngOnDestroy();
    expect(definitions.isAlive).toBeFalsy();
  });
});
