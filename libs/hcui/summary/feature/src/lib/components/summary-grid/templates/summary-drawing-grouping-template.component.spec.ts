import { TestBed } from '@angular/core/testing';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { SummaryDrawingGroupingTemplateComponent } from './summary-drawing-grouping-template.component';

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
    it('loadCellLookupData() should return the estimateId and drawingName for estimates with no drawing', () => {
        const fixture = TestBed.createComponent(SummaryDrawingGroupingTemplateComponent);
        const component = fixture.componentInstance;
        const rowData = { column: { dataField: 'drawingId',  }, data: { key: '1234' } };
        const cellLookupData = { estimateId: '1234', drawingName: 'No drawing'};

        const translocoServiceStub = TestBed.inject(TranslocoService);
        spyOn(translocoServiceStub, 'translate').and.returnValue(cellLookupData.drawingName);
    
        spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue(cellLookupData);
    
        const result = component.getDrawingName(rowData);
        expect(BaseCellTemplateComponent.prototype.loadCellLookupData).toHaveBeenCalled();
        expect(result).toEqual(cellLookupData.drawingName);
      });

      it('loadCellLookupData() should return the drawingName for an existing drawing', () => {
        const fixture = TestBed.createComponent(SummaryDrawingGroupingTemplateComponent);
        const component = fixture.componentInstance;
        const rowData = { column: { dataField: 'drawingId',  }, data: { key: 'drawingId' } };
        const cellLookupData = { estimateId: 'estimateId', drawingName: 'Drawing 1'};
    
        spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue(cellLookupData);
    
        const result = component.getDrawingName(rowData);
        expect(BaseCellTemplateComponent.prototype.loadCellLookupData).toHaveBeenCalled();
        expect(result).toEqual(cellLookupData.drawingName);
      });
  });
});
