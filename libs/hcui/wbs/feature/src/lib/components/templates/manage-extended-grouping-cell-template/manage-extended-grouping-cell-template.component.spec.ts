import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { DxTemplateDirective } from 'devextreme-angular';
import { MockDirective } from 'ng-mocks';
import { ManageExtendedGroupingCellTemplateComponent } from './manage-extended-grouping-cell-template.component';

describe('WbsExtendedGroupingCellTemplateComponent', () => {
  let component: ManageExtendedGroupingCellTemplateComponent;
  let fixture: ComponentFixture<ManageExtendedGroupingCellTemplateComponent>;
  let areaNode: WbsNode;
  let items;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManageExtendedGroupingCellTemplateComponent, MockDirective(DxTemplateDirective)],
    }).compileComponents();
  });

  beforeEach(() => {
    areaNode = {
      forestId: 'forestId',
      id: 'idArea1',
      nodeName: 'Area 1',
      treeId: 'areaTreeId',
    };
    const areaItems = [areaNode];
    items = [
      {
        key: 'Area',
        items: areaItems,
      },
      {
        key: 'Phase',
        items: [],
      },
      {
        key: 'System',
        items: [],
      },
    ];

    fixture = TestBed.createComponent(ManageExtendedGroupingCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('getTreeName() should return displayValue of the groupingInfo', () => {
    const groupingInfo = {
      displayValue: 'TreeName',
    };
    expect(component.getTreeName(groupingInfo)).toEqual(groupingInfo.displayValue);
  });

  describe('addRow()', () => {
    it('should add a new item to the correct category when the row is expanded', fakeAsync(() => {
      const groupingInfo = {
        component: {
          beginUpdate: jasmine.createSpy('beginUpdate'),
          endUpdate: jasmine.createSpy('endUpdate'),
          getCellElement() {
            return {
              click() {},
            };
          },
          getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue('rowIndex'),
          selectRows: jasmine.createSpy('selectRows'),
          editRow: jasmine.createSpy('editRow'),
          getSelectedRowKeys: jasmine.createSpy('getSelectedRowKeys').and.returnValue(['rowKey']),
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([{ isNewNode: true }]),
          getDataSource() {
            return {
              store() {
                return {
                  push: jasmine.createSpy('push'),
                };
              },
              items() {
                return items;
              },
            };
          },
          refresh: jasmine.createSpy('refresh').and.returnValue(<any>Promise.resolve()),
        },
        data: {
          items: [areaNode],
          key: 'Area',
        },
        row: {
          isExpanded: true,
        },
      };

      component.onAddRowClick(groupingInfo);
      tick();

      expect(groupingInfo.component.beginUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.endUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.editRow).toHaveBeenCalled();
    }));

    it('should add a new item to the correct category when the row is not expanded', fakeAsync(() => {
      const groupingInfo = {
        component: {
          beginUpdate: jasmine.createSpy('beginUpdate'),
          endUpdate: jasmine.createSpy('endUpdate'),
          getCellElement() {
            return {
              click() {},
            };
          },
          getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue('rowIndex'),
          selectRows: jasmine.createSpy('selectRows'),
          editRow: jasmine.createSpy('editRow'),
          getSelectedRowKeys: jasmine.createSpy('getSelectedRowKeys').and.returnValue(['rowKey']),
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([undefined]),
          getDataSource() {
            return {
              store() {
                return {
                  push: jasmine.createSpy('push'),
                };
              },
              items() {
                return items;
              },
            };
          },
          refresh: jasmine.createSpy('refresh').and.returnValue(<any>Promise.resolve()),
          expandRow: jasmine.createSpy('expandRow').and.returnValue(<any>Promise.resolve()),
        },
        data: {
          collapsedItems: [areaNode],
          key: 'Area',
        },
        row: {
          isExpanded: false,
        },
      };

      const addRowSpy = spyOn(component, 'addRow').and.callThrough();

      component.onAddRowClick(groupingInfo);
      tick();

      expect(groupingInfo.component.beginUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.endUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.editRow).toHaveBeenCalled();
      expect(addRowSpy).toHaveBeenCalled();
    }));
  });
});