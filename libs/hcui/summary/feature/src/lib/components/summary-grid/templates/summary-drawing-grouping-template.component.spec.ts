import { TestBed } from '@angular/core/testing';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { SummaryDrawingGroupingTemplateComponent } from './summary-drawing-grouping-template.component';
import { using } from 'jasmine-test-cases';

describe('SummaryDrawingGroupingTemplateComponent', () => {
  const translocoServiceStub = <any>{
    translate() {},
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SummaryDrawingGroupingTemplateComponent],
      providers: [
        {
          provide: TranslocoService,
          useFactory: () => translocoServiceStub,
        },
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
      spyOn(translocoServiceStub, 'translate').and.returnValue('drawingName');

      spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue(cellLookupData);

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
      spyOn(translocoServiceStub, 'translate').and.returnValue('No drawing');

      spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue(cellLookupData);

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
      const translocoServiceSpy = spyOn(translocoServiceStub, 'translate');

      spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue(cellLookupData);

      const result = component.getDrawingName(rowData);

      expect(BaseCellTemplateComponent.prototype.loadCellLookupData).toHaveBeenCalled();
      expect(result).toEqual(cellLookupData.drawingName);
      expect(translocoServiceSpy).not.toHaveBeenCalled();
    });
  });
});
