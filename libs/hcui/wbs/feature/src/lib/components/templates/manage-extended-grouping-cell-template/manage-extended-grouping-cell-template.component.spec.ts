import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { DxTemplateDirective } from 'devextreme-angular';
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
    it('should add a new item to the correct category', () => {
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
          getRowIndexByKey: jasmine.createSpy('getRowIndexByKey'),
          selectRows: jasmine.createSpy('selectRows'),
          getDataSource() {
            return {
              items() {
                return items;
              },
            };
          },
        },
        data: {
          items: [areaNode],
          key: 'Area',
        },
      };

      component.addRow(groupingInfo);

      expect(groupingInfo.component.beginUpdate).toHaveBeenCalledTimes(1);
      expect(groupingInfo.component.endUpdate).toHaveBeenCalledTimes(1);
      expect(groupingInfo.component.saveEditData).toHaveBeenCalledTimes(1);
      expect(groupingInfo.component.selectRows).toHaveBeenCalledTimes(1);

      const newListOfItems = groupingInfo.component.getDataSource().items();
      const areaCategory = newListOfItems[0];
      expect(areaCategory.items.length).toEqual(areaItems.length + 1);
    });  
  });
});