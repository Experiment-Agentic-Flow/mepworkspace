import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxTemplateDirective } from 'devextreme-angular';
import { MockDirective } from 'ng-mocks';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { WbsAuditTrailExtendedCellTemplateComponent } from './wbs-audit-trail-extended-cell-template.component';
import { WBSGridExtensionMethods } from '../../configuration/wbs-grid-extension-methods';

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

  it('getNodeName should return the node name using cell data', () => {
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

    const expectedResult = cellData.data[cellData.column.dataField];

    const result = component.getNodeName(cellData);

    expect(result).toEqual(expectedResult);
  });

  it('getColor should return the tree color from loadCellLookupData', () => {
    const customerForestId = 'customer_ForestId';
    const wbsColor = '#FFBE00';
    const cellData = {
      column: {
        dataField: 'workBreakdown3',
      },
      data: <EstimateLineItem>{
        workBreakdown3: 'wbs3',
        workBreakdown2: 'system',
        id: '100',
      },
    };
    const cellLookupData = { color: wbsColor };
     fixture.componentInstance.extensionMethods = <WBSGridExtensionMethods>{
       loadWbsLookUpData: () => cellLookupData,
       customerForestId: customerForestId,
     };

    const result = component.getColor(cellData);

    expect(result).toEqual(wbsColor);
  });
});
