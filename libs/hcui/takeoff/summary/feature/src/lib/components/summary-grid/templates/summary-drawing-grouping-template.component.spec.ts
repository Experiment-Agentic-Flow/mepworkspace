import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { SummaryDrawingGroupingTemplateComponent } from './summary-drawing-grouping-template.component';

describe('SummaryDrawingGroupingTemplateComponent', () => {
  const translocoServiceStub = <any>{
    translate() {},
  };
  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      declarations: [SummaryDrawingGroupingTemplateComponent],
      providers: [
        {
          provide: TranslocoService,
          useFactory: () => translocoServiceStub,
        },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  describe('groupByDrawing', () => {
    it('getDrawingName() should return the drawingName when drawingName is defined and estimateId is equal with drawingId', () => {
      const fixture = TestBed.createComponent(SummaryDrawingGroupingTemplateComponent);
      const component = fixture.componentInstance;
      const rowData = { column: { dataField: 'drawingId' }, data: { key: '1234' } };
      const cellLookupData = { estimateId: '1234', drawingName: 'drawingName' };

      const translocoServiceStub = TestBed.inject(TranslocoService);
      jest.spyOn(translocoServiceStub, 'translate').mockReturnValue('drawingName');

      jest.spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').mockReturnValue(cellLookupData);

      const result = component.getDrawingName(rowData);
      expect(BaseCellTemplateComponent.prototype.loadCellLookupData).toHaveBeenCalled();
      expect(result).toEqual(cellLookupData.drawingName);
    });

    it('getDrawingName() should return "No drawing" when drawingName is undefined and estimateId is equal with drawingId', () => {
      const fixture = TestBed.createComponent(SummaryDrawingGroupingTemplateComponent);
      const component = fixture.componentInstance;
      const rowData = { column: { dataField: 'drawingId' }, data: { key: '1234' } };
      const cellLookupData = { estimateId: '1234', drawingName: undefined };

      const translocoServiceStub = TestBed.inject(TranslocoService);
      jest.spyOn(translocoServiceStub, 'translate').mockReturnValue('No drawing');

      jest.spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').mockReturnValue(cellLookupData);

      const result = component.getDrawingName(rowData);
      expect(BaseCellTemplateComponent.prototype.loadCellLookupData).toHaveBeenCalled();
      expect(result).toEqual('No drawing');
    });

    it('getDrawingName() should return the cellLookupData.drawingName when drawingName is defined and estimateId is not equal with drawingId', () => {
      const fixture = TestBed.createComponent(SummaryDrawingGroupingTemplateComponent);
      const component = fixture.componentInstance;
      const rowData = { column: { dataField: 'drawingId' }, data: { key: 'drawingId' } };
      const cellLookupData = { estimateId: 'estimateId', drawingName: 'Drawing 1' };

      const translocoServiceStub = TestBed.inject(TranslocoService);
      const translocoServiceSpy = jest.spyOn(translocoServiceStub, 'translate');

      jest.spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').mockReturnValue(cellLookupData);

      const result = component.getDrawingName(rowData);

      expect(BaseCellTemplateComponent.prototype.loadCellLookupData).toHaveBeenCalled();
      expect(result).toEqual(cellLookupData.drawingName);
      expect(translocoServiceSpy).not.toHaveBeenCalled();
    });
  });
});
