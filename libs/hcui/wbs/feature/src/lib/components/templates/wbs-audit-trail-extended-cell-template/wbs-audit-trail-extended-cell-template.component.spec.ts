import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxTemplateDirective } from 'devextreme-angular';
import { MockDirective } from 'ng-mocks';
import { EstimateLineItem, WbsNodeExtended } from '@hcworkspace/data-models/estimate-models';
import { WbsAuditTrailExtendedCellTemplateComponent } from './wbs-audit-trail-extended-cell-template.component';

describe('WbsAuditTrailExtendedCellTemplateComponent', () => {
  let component: WbsAuditTrailExtendedCellTemplateComponent;
  let fixture: ComponentFixture<WbsAuditTrailExtendedCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WbsAuditTrailExtendedCellTemplateComponent, MockDirective(DxTemplateDirective)],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsAuditTrailExtendedCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('getWbsTagData should return the node name using cell data and the tree color from loadCellLookupData', () => {
    const wbs3Tag = 'wbs3';
    const cellData = {
      column: {
        dataField: 'workBreakdown3',
      },
      data: <EstimateLineItem>{
        workBreakdown3: wbs3Tag,
        workBreakdown2: 'system',
        id: '100',
      },
    };
    const cellLookupData = { color: '#FFBE00' };
    const expectedResult = <WbsNodeExtended>{
      color: cellLookupData.color,
      nodeName: cellData.data[cellData.column.dataField],
    };

    spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue(cellLookupData);

    const result = component.getWbsTagData(cellData);

    expect(result).toEqual(expectedResult);
    expect(BaseCellTemplateComponent.prototype.loadCellLookupData).toHaveBeenCalledWith(cellData);
  });
});
