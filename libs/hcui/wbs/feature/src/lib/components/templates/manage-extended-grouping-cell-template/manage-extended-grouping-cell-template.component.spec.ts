import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { DxTemplateDirective } from 'devextreme-angular';
import { using } from 'jasmine-test-cases';
import { MockDirective } from 'ng-mocks';

import { ManageExtendedGroupingCellTemplateComponent } from './manage-extended-grouping-cell-template.component';

describe('WbsExtendedGroupingCellTemplateComponent', () => {
  let component: ManageExtendedGroupingCellTemplateComponent;
  let fixture: ComponentFixture<ManageExtendedGroupingCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ManageExtendedGroupingCellTemplateComponent, MockDirective(DxTemplateDirective) ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageExtendedGroupingCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('getTreeName() should return displayValue of the groupingInfo', () => {
    const groupingInfo = {
      displayValue: 'TreeName'
    };
    expect(component.getTreeName(groupingInfo)).toEqual(groupingInfo.displayValue);
  })

  describe('addRow()', () => {
    using.cases([true], [false]).it('should add a new item to the correct category', (isExpanded) => {
      const areaNode: WbsNode = {
        forestId: 'forestId',
        id: 'idArea1',
        nodeName: 'Area 1',
        treeId: 'areaTreeId',
      };
      const areaItems = [areaNode];
      const items = [
        {
          key: 'Area',
          items: areaItems
        },
        {
          key: 'Phase',
          items: []
        },
        {
          key: 'System',
          items: []
        }
      ]

      const groupingInfo = {
        component: {
          beginUpdate: jasmine.createSpy('beginUpdate'),
          endUpdate: jasmine.createSpy('endUpdate'),
          saveEditData: jasmine.createSpy('saveEditData'),
          getCellElement() {
            return {
              click() {},
            };
          },
          getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue('rowIndex'),
          selectRows: jasmine.createSpy('selectRows'),
          getSelectedRowKeys: jasmine.createSpy('getSelectedRowKeys').and.returnValue('rowKey'),
          getDataSource() {
            return {
              items() {
                return items;
              },
              store() {
                return items;
              },
            };
          },
          refresh(){
            return {
              then() {}
            }
          }
        },
        data: {
          items: [areaNode],
          key: 'Area',
        },
        row: {
          isExpanded: isExpanded
        },
      };

      component.onAddRowClick(groupingInfo);

      expect(groupingInfo.component.beginUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.endUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.saveEditData).toHaveBeenCalled();
      expect(groupingInfo.component.selectRows).toHaveBeenCalled();

      const newListOfItems = groupingInfo.component.getDataSource().items();
      const areaCategory = newListOfItems[0];
      expect(areaCategory.items.length).toEqual(areaItems.length + 1);
    });  
  });
});