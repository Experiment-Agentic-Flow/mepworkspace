import { TestBed } from '@angular/core/testing';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockModule } from 'ng-mocks';
import { of } from 'rxjs';
import { ScalesService } from '../../../services/scales.service';
import { DrawingGridColumnDefinition } from './drawing-grid-column-definition';
import { StatusType } from '@hcworkspace/shared/estimating/drawings/model';

describe('DrawingGridColumnDefinition', () => {
  const defaultStatusItems = [
    { id: StatusType.None, value: 'drawingsFeature.newDrawingList.drawingStatus.none' },
    { id: StatusType.InProgress, value: 'drawingsFeature.newDrawingList.drawingStatus.inProgress' },
    { id: StatusType.Complete, value: 'drawingsFeature.newDrawingList.drawingStatus.complete' },
  ];

  const allStatusItems = [
    { id: StatusType.None, value: 'drawingsFeature.newDrawingList.drawingStatus.none' },
    { id: StatusType.InProgress, value: 'drawingsFeature.newDrawingList.drawingStatus.inProgress' },
    { id: StatusType.Complete, value: 'drawingsFeature.newDrawingList.drawingStatus.complete' },
    { id: StatusType.NewVersion, value: 'drawingsFeature.newDrawingList.drawingStatus.newVersion' },
  ];

  beforeEach(() => {
    const scalesServiceStub = {
      scales$: of([]),
    };
    const drawingsServiceStub = {
      drawingNameExists() {},
    };
    const drawingsFacadeStub = {
      allActiveDrawings$: of(),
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
        DrawingGridColumnDefinition,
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
        propertyName: 'selection',
        expected: { type: 'selection', headerCellTemplate: 'multiSelection', cssClass: 'large-checkbox', width: '7%' },
      },
      {
        propertyName: 'thumbnailPath',
        expected: { dataField: 'thumbnailPath', alignment: 'left', cssClass: 'read-only-cell', width: '13%' },
      },
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
          alignment: 'left',
          allowSorting: true,
          cssClass: 'read-only-cell',
          width: '20%',
        },
      },
      {
        propertyName: 'versionText',
        expected: {
          dataField: 'versionText',
          alignment: 'left',
          allowSorting: true,
          cssClass: 'read-only-cell',
          width: '8%',
        },
      },
      {
        propertyName: 'hasAnnotations',
        expected: { dataField: 'hasAnnotations', alignment: 'left', cssClass: 'read-only-cell', width: '3%' },
      },
      {
        propertyName: 'hasAIDetections',
        expected: { dataField: 'hasPendingAIDetection', alignment: 'left', cssClass: 'read-only-cell', width: '3%' },
      },
      {
        propertyName: 'status',
        expected: {
          dataField: 'status',
          alignment: 'left',
          showEditorAlways: false,
          cssClass: 'editable-dropdown-cell',
          width: '10%',
        },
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
        propertyName: 'showHidePreviousVersions',
        expected: {
          dataField: 'previousVersions',
          cssClass: 'read-only-cell',
          width: '16%',
        },
      },
      {
        propertyName: 'blank1',
        expected: { dataField: 'blank1', dataType: 'string', cssClass: 'read-only-cell', width: '1%' },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(DrawingGridColumnDefinition);
        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('Status Column', () => {
    it(`should set statusItems list to fill the lookup box with setStatusItems`, () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allActiveDrawings$ = of(<any>[{ id: 'test', name: 'test-data', status: StatusType.NewVersion }]);

      const definitions = TestBed.inject(DrawingGridColumnDefinition);

      const result = definitions.setStatusItems(definitions.drawings[0]);

      expect(definitions.status.lookup.dataSource).toBeDefined();
      expect(definitions.statusItems).toEqual(result);
    });
  });

  it(`should set drawings to allActiveDrawings`, () => {
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.allActiveDrawings$ = of(<any>[{ id: 'test', name: 'test-data' }]);

    const definitions = TestBed.inject(DrawingGridColumnDefinition);

    drawingsFacade.allActiveDrawings$.subscribe((drawings) => {
      expect(definitions.drawings).toEqual(drawings);
    });
  });

  describe('Name calculateCellValue', () => {
    it(`should show first 250 characters if name exceeds 250 characters`, () => {
      const definitions = TestBed.inject(DrawingGridColumnDefinition);
      const langLengthText =
        'This is a free online calculator which counts the number of characters or letters in a text, useful for your tweets on Twitter, as well as a multitude of other applications This is a free online calculator which counts the number of characters or test';

      expect(definitions.name.calculateCellValue({ name: langLengthText })).not.toEqual(langLengthText);
    });

    it(`should show name if name not exceeds 250 characters`, () => {
      const definitions = TestBed.inject(DrawingGridColumnDefinition);

      expect(definitions.name.calculateCellValue({ name: 'Test' })).toEqual('Test');
    });

    it(`should check rowData have name property`, () => {
      const definitions = TestBed.inject(DrawingGridColumnDefinition);

      expect(definitions.name.calculateCellValue({ status: '' })).toBeUndefined();
    });
  });

  describe('versionText calculateCellValue', () => {
    it(`should show V1 if no version properties `, () => {
      const definitions = TestBed.inject(DrawingGridColumnDefinition);
      definitions.formatVersionText = (versionNumber: number) => {
        return 'V' + versionNumber;
      };
      expect(definitions.versionText.calculateCellValue({})).toEqual('V1');
    });

    it(`should use versionNumber if no versionText`, () => {
      const definitions = TestBed.inject(DrawingGridColumnDefinition);
      definitions.formatVersionText = (versionNumber: number) => {
        return 'V' + versionNumber;
      };

      expect(definitions.versionText.calculateCellValue({ versionNumber: 3 })).toEqual('V3');
    });

    it(`should use versionText if present`, () => {
      const definitions = TestBed.inject(DrawingGridColumnDefinition);

      expect(definitions.versionText.calculateCellValue({ versionText: 'Version 3', versionNumber: 3 })).toEqual(
        'Version 3'
      );
    });
  });

  describe('scale', () => {
    describe('customizeText', () => {
      it('should return cell text if defined', () => {
        const cellInfo = {
          valueText: 'test-value-text',
        };

        const subject = TestBed.inject(DrawingGridColumnDefinition);
        const result = subject.scale.customizeText(cellInfo);

        expect(result).toBe('test-value-text');
      });

      it('should return "No Scale Selected" if cell text is not defined', () => {
        const cellInfo = {
          valueText: undefined,
        };

        const subject = TestBed.inject(DrawingGridColumnDefinition);
        const result = subject.scale.customizeText(cellInfo);

        expect(result).toBe('drawingsFeature.newDrawingList.noScaleSelected');
      });
    });
  });

  describe('sortingMethod', () => {
    it('should return -1 when value1 is undefine', () => {
      const definitions = TestBed.inject(DrawingGridColumnDefinition);

      const result = definitions.sortingMethod(undefined, 'test-2');
      expect(result).toBe(-1);
    });

    it('should return 0 when value 1 & value2 are undefine', () => {
      const definitions = TestBed.inject(DrawingGridColumnDefinition);

      const result = definitions.sortingMethod(undefined, undefined);
      expect(result).toBe(0);
    });

    it('should return 1 when value2 is undefine', () => {
      const definitions = TestBed.inject(DrawingGridColumnDefinition);

      const result = definitions.sortingMethod('test-1', undefined);
      expect(result).toBe(1);
    });

    it('should return zero if two strings are equal', () => {
      const definitions = TestBed.inject(DrawingGridColumnDefinition);

      const result = definitions.sortingMethod('test-1', 'test-1');
      expect(result).toBe(0);
    });

    it('should return -1 if values are different by numeric ascending', () => {
      const definitions = TestBed.inject(DrawingGridColumnDefinition);

      const result = definitions.sortingMethod('test 1', 'test 2');
      expect(result).toBe(-1);
    });

    it('should return 1 if values are different by numeric descending', () => {
      const definitions = TestBed.inject(DrawingGridColumnDefinition);

      const result = definitions.sortingMethod('test 2', 'test 1');
      expect(result).toBe(1);
    });
  });

  describe('validateUniqueName', () => {
    it('should pass validation if the current drawing name not exist in drawings list', () => {
      const eventArg = <any>{
        data: <any>{ id: 'test' },
        value: 'test-data',
      };

      const definitions = TestBed.inject(DrawingGridColumnDefinition);
      definitions.drawings = <any>[{ id: 'test', name: 'test-data' }];
      const result = definitions.validateUniqueName(eventArg);
      expect(result).toBeTruthy();
    });

    it('should fail validation if the current drawing name already exist', () => {
      const definitions = TestBed.inject(DrawingGridColumnDefinition);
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

      const spy = spyOn(drawingsService, 'drawingNameExists').and.returnValue(of(true));
      definitions.validateUniqueName(eventArg2);

      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('setStatusItems', () => {
    it('should filter New Version out of statusItems when New Version is not the current status', () => {
      const definitions = TestBed.inject(DrawingGridColumnDefinition);
      definitions.drawings = <any>[{ id: 'test', name: 'test-data', status: StatusType.None }];

      const result = definitions.setStatusItems(definitions.drawings[0]);

      expect(result).toBeTruthy();
      expect(result).toEqual(defaultStatusItems);
    });

    it('should include New Version in statusItems when it is the current drawing status', () => {
      const definitions = TestBed.inject(DrawingGridColumnDefinition);
      definitions.drawings = <any>[{ id: 'test', name: 'test-data', status: StatusType.NewVersion }];

      const result = definitions.setStatusItems(definitions.drawings[0]);

      expect(result).toBeTruthy();
      expect(result).toEqual(allStatusItems);
    });
  });

  it(`should set isAlive to false on ngOnDestroy`, () => {
    const definitions = TestBed.inject(DrawingGridColumnDefinition);
    definitions.ngOnDestroy();
    expect(definitions.isAlive).toBeFalsy();
  });
});
