import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxTemplateDirective } from 'devextreme-angular';
import { Guid } from 'guid-typescript';
import { MockDirective } from 'ng-mocks';
import { ManageExtendedGroupingCellTemplateComponent } from './manage-extended-grouping-cell-template.component';

describe('WbsExtendedGroupingCellTemplateComponent', () => {
  let component: ManageExtendedGroupingCellTemplateComponent;
  let fixture: ComponentFixture<ManageExtendedGroupingCellTemplateComponent>;
  let areaNode: WbsNode;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ManageExtendedGroupingCellTemplateComponent, MockDirective(DxTemplateDirective)],
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();

    areaNode = {
      forestId: 'forestId',
      id: 'idArea1',
      nodeName: 'Area 1',
      treeId: 'areaTreeId',
    };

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

  describe('onAddRowClick()', () => {
    it('should add a new row to the correct category when the grouping row has to be expanded', fakeAsync(() => {
      const groupingKey = 'Area';
      const newRowIndex = 1;
      const groupingInfo = {
        component: {
          beginUpdate: jasmine.createSpy('beginUpdate'),
          endUpdate: jasmine.createSpy('endUpdate'),
          getCellElement() {
            return {
              click() {},
            };
          },
          getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue(newRowIndex),
          selectRows: jasmine.createSpy('selectRows'),
          editRow: jasmine.createSpy('editRow'),
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([]),
          getDataSource: jasmine.createSpy('getDataSource').and.returnValue({
            store: jasmine.createSpy('store').and.returnValue({
              push: jasmine.createSpy('push'),
            }),
          }),
          refresh: jasmine.createSpy('refresh').and.returnValue(<any>Promise.resolve()),
          expandRow: jasmine.createSpy('expandRow').and.returnValue(Promise.resolve()),
        },
        data: {
          collapsedItems: [areaNode],
          items: [],
          key: groupingKey,
        },
        row: {
          isExpanded: false,
        },
      };

      const rowId = '1234';
      Guid.create = jasmine.createSpy('create').and.returnValue(rowId);
      const forestId = areaNode.forestId;
      component.extensionMethods = {
        customerForestId: forestId,
      };

      const expectedNewRowInfo = {
        id: rowId,
        treeId: areaNode.treeId,
        treeName: groupingKey,
        forestId: forestId,
        isNewNode: true,
      };

      component.onAddRowClick(groupingInfo);
      tick();

      expect(groupingInfo.component.beginUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.endUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.expandRow).toHaveBeenCalled();
      expect(groupingInfo.component.editRow).toHaveBeenCalledWith(newRowIndex);
      expect(groupingInfo.component.getSelectedRowsData).toHaveBeenCalled();
      expect(groupingInfo.component.getDataSource().store().push).toHaveBeenCalledWith([
        { type: 'insert', data: expectedNewRowInfo, key: rowId },
      ]);
    }));

    it('should update the row and set it to edit mode for the correct category when is a placeholder row', fakeAsync(() => {
      const areaNode = {
        forestId: 'forestId',
        id: 'idArea1',
        nodeName: 'Area 1',
        treeId: 'areaTreeId',
        isPlaceholderRow: true,
      };
      const groupingKey = 'Area';
      const newRowIndex = 1;
      const groupingInfo = {
        component: {
          beginUpdate: jasmine.createSpy('beginUpdate'),
          endUpdate: jasmine.createSpy('endUpdate'),
          getCellElement() {
            return {
              click() {},
            };
          },
          getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue(newRowIndex),
          selectRows: jasmine.createSpy('selectRows'),
          editRow: jasmine.createSpy('editRow'),
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([]),
          getDataSource: jasmine.createSpy('getDataSource').and.returnValue({
            store: jasmine.createSpy('store').and.returnValue({
              push: jasmine.createSpy('push'),
            }),
          }),
          refresh: jasmine.createSpy('refresh').and.returnValue(<any>Promise.resolve()),
          expandRow: jasmine.createSpy('expandRow').and.returnValue(Promise.resolve()),
        },
        data: {
          collapsedItems: [areaNode],
          items: [],
          key: groupingKey,
        },
        row: {
          isExpanded: false,
        },
      };

      Guid.create = jasmine.createSpy('create').and.returnValue(areaNode.id);
      const forestId = areaNode.forestId;
      component.extensionMethods = {
        customerForestId: forestId,
      };

      const expectedNewRowInfo = {
        id: areaNode.id,
        treeId: areaNode.treeId,
        treeName: groupingKey,
        forestId: forestId,
        isNewNode: true,
        nodeName: '',
        isPlaceholderRow: true,
      };

      component.onAddRowClick(groupingInfo);
      tick();

      expect(groupingInfo.component.beginUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.endUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.expandRow).toHaveBeenCalled();
      expect(groupingInfo.component.editRow).toHaveBeenCalledWith(newRowIndex);
      expect(groupingInfo.component.getSelectedRowsData).toHaveBeenCalled();
      expect(groupingInfo.component.getDataSource().store().push).toHaveBeenCalledTimes(1);
      expect(groupingInfo.component.getDataSource().store().push).toHaveBeenCalledWith([
        { type: 'update', data: expectedNewRowInfo, key: expectedNewRowInfo.id },
      ]);
    }));

    it('should update the placeholder row for the coresponding category when adding a new node to another empty category', fakeAsync(() => {
      const selectedRowsData = [{
        forestId: 'forestId',
        id: '321',
        treeId: 'phaseTreeId',
        treeName: 'Phase',
        isPlaceholderRow: true,
      }];
      const groupingKey = 'Area';
      const newRowIndex = 1;
      const areaNode = {
        forestId: 'forestId',
        id: '1234',
        nodeName: 'Area 1',
        treeId: 'areaTreeId',
        isPlaceholderRow: true,
      };
      const groupingInfo = {
        component: {
          beginUpdate: jasmine.createSpy('beginUpdate'),
          endUpdate: jasmine.createSpy('endUpdate'),
          getCellElement() {
            return {
              click() {},
            };
          },
          getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue(newRowIndex),
          selectRows: jasmine.createSpy('selectRows'),
          editRow: jasmine.createSpy('editRow'),
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue(selectedRowsData),
          getDataSource: jasmine.createSpy('getDataSource').and.returnValue({
            store: jasmine.createSpy('store').and.returnValue({
              push: jasmine.createSpy('push').and.callThrough(),
            }),
          }),
          refresh: jasmine.createSpy('refresh').and.returnValue(<any>Promise.resolve()),
        },
        data: {
          items: [areaNode],
          key: groupingKey,
        },
        row: {
          isExpanded: true,
        },
      };

      const rowId = '1234';
      Guid.create = jasmine.createSpy('create').and.returnValue(rowId);
      const forestId = areaNode.forestId;
      component.extensionMethods = {
        customerForestId: forestId,
      };

      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate').and.returnValue('nodeName');

      const expectedNewRowInfo = {
        id: rowId,
        treeId: areaNode.treeId,
        treeName: groupingKey,
        forestId: forestId,
        isNewNode: true,
        isPlaceholderRow: true,
        nodeName: '',
      };
      const expectedPlaceholderRow = {
        id: '321',
        treeId: 'phaseTreeId',
        treeName: groupingKey,
        forestId: forestId,
        nodeName: 'nodeName',
        isPlaceholderRow: true,
      };

      component.onAddRowClick(groupingInfo);
      tick();

      expect(groupingInfo.component.beginUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.endUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.editRow).toHaveBeenCalledWith(newRowIndex);
      expect(groupingInfo.component.getSelectedRowsData).toHaveBeenCalled();
      const pushSpy = groupingInfo.component.getDataSource().store().push;
      expect(pushSpy).toHaveBeenCalledTimes(2);
      expect(pushSpy.calls.all()[0].args[0]).toEqual([{ type: 'update', data: expectedNewRowInfo, key: rowId }]);
      expect(pushSpy.calls.all()[1].args[0]).toEqual([
        { type: 'update', data: expectedPlaceholderRow, key: expectedPlaceholderRow.id },
      ]);
      expect(groupingInfo.component.refresh).toHaveBeenCalled();
      expect(translateSpy).toHaveBeenCalled();
    }));

    [[], [null], [{ id: '321', treeId: '1_Phase', treeName: 'Phase', isNewNode: false }]].forEach(
      (selectedRowsData) => {
        it('should add a new row to the correct category when the grouping row is already expanded and not remove any selected row', fakeAsync(() => {
          const groupingKey = 'Area';
          const newRowIndex = 1;
          const groupingInfo = {
            component: {
              beginUpdate: jasmine.createSpy('beginUpdate'),
              endUpdate: jasmine.createSpy('endUpdate'),
              getCellElement() {
                return {
                  click() {},
                };
              },
              getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue(newRowIndex),
              selectRows: jasmine.createSpy('selectRows'),
              editRow: jasmine.createSpy('editRow'),
              getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue(selectedRowsData),
              getDataSource: jasmine.createSpy('getDataSource').and.returnValue({
                store: jasmine.createSpy('store').and.returnValue({
                  push: jasmine.createSpy('push'),
                }),
              }),
              refresh: jasmine.createSpy('refresh').and.returnValue(<any>Promise.resolve()),
            },
            data: {
              items: [areaNode],
              key: groupingKey,
            },
            row: {
              isExpanded: true,
            },
          };

          const rowId = '1234';
          Guid.create = jasmine.createSpy('create').and.returnValue(rowId);
          const forestId = areaNode.forestId;
          component.extensionMethods = {
            customerForestId: forestId,
          };

          const expectedNewRowInfo = {
            id: rowId,
            treeId: areaNode.treeId,
            treeName: groupingKey,
            forestId: forestId,
            isNewNode: true,
          };

          component.onAddRowClick(groupingInfo);
          tick();

          expect(groupingInfo.component.beginUpdate).toHaveBeenCalled();
          expect(groupingInfo.component.endUpdate).toHaveBeenCalled();
          expect(groupingInfo.component.editRow).toHaveBeenCalledWith(newRowIndex);
          expect(groupingInfo.component.getSelectedRowsData).toHaveBeenCalled();
          expect(groupingInfo.component.getDataSource().store().push).toHaveBeenCalledTimes(1);
          expect(groupingInfo.component.getDataSource().store().push).toHaveBeenCalledWith([
            { type: 'insert', data: expectedNewRowInfo, key: rowId },
          ]);
        }));
      }
    );

    it('should add a new row to the correct category when the grouping row is already expanded and is a placeholder row', fakeAsync(() => {
      const selectedRowsData = [{
        id: '321',
        treeId: '1_Phase',
        forestId: 'forestId',
        treeName: 'Phase',
        isNewNode: false,
        isPlaceholderRow: true,
      }];
      const groupingKey = 'Area';
      const newRowIndex = 1;
      const areaNode = {
        forestId: 'forestId',
        id: '1234',
        nodeName: 'Area 1',
        treeId: 'areaTreeId',
        isPlaceholderRow: false,
      };
      const groupingInfo = {
        component: {
          beginUpdate: jasmine.createSpy('beginUpdate'),
          endUpdate: jasmine.createSpy('endUpdate'),
          getCellElement() {
            return {
              click() {},
            };
          },
          getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue(newRowIndex),
          selectRows: jasmine.createSpy('selectRows'),
          editRow: jasmine.createSpy('editRow'),
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue(selectedRowsData),
          getDataSource: jasmine.createSpy('getDataSource').and.returnValue({
            store: jasmine.createSpy('store').and.returnValue({
              push: jasmine.createSpy('push').and.callThrough(),
            }),
          }),
          refresh: jasmine.createSpy('refresh').and.returnValue(<any>Promise.resolve()),
        },
        data: {
          items: [areaNode],
          key: groupingKey,
        },
        row: {
          isExpanded: true,
        },
      };

      const rowId = '1234';
      Guid.create = jasmine.createSpy('create').and.returnValue(rowId);
      const forestId = areaNode.forestId;
      component.extensionMethods = {
        customerForestId: forestId,
      };

      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate').and.returnValue('nodeName');

      const expectedNewRowInfo = {
        id: rowId,
        treeId: areaNode.treeId,
        treeName: groupingKey,
        forestId: forestId,
        isNewNode: true,
      };
      const expectedPlaceholderRow = {
        id: '321',
        treeId: '1_Phase',
        treeName: groupingKey,
        forestId: forestId,
        nodeName: 'nodeName',
        isPlaceholderRow: true,
      };

      component.onAddRowClick(groupingInfo);
      tick();

      expect(groupingInfo.component.beginUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.endUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.editRow).toHaveBeenCalledWith(newRowIndex);
      expect(groupingInfo.component.getSelectedRowsData).toHaveBeenCalled();
      const pushSpy = groupingInfo.component.getDataSource().store().push;
      expect(pushSpy).toHaveBeenCalledTimes(2);
      expect(pushSpy.calls.all()[0].args[0]).toEqual([{ type: 'insert', data: expectedNewRowInfo, key: rowId }]);
      expect(pushSpy.calls.all()[1].args[0]).toEqual([
        { type: 'update', data: expectedPlaceholderRow, key: expectedPlaceholderRow.id },
      ]);
      expect(groupingInfo.component.refresh).toHaveBeenCalled();
      expect(translateSpy).toHaveBeenCalled();
    }));

    it('should add a new row to the correct category and remove the previous selected new row if isNewNode is true', fakeAsync(() => {
      const groupingKey = 'Area';
      const newRowIndex = 1;
      const selectedNewRowKey = '12';
      const selectedNewRow = {
        id: selectedNewRowKey,
        treeId: '1_Phase',
        treeName: 'Phase',
        isNewNode: true,
      };
      const groupingInfo = {
        component: {
          beginUpdate: jasmine.createSpy('beginUpdate'),
          endUpdate: jasmine.createSpy('endUpdate'),
          getCellElement() {
            return {
              click() {},
            };
          },
          getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue(newRowIndex),
          selectRows: jasmine.createSpy('selectRows'),
          editRow: jasmine.createSpy('editRow'),
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue([selectedNewRow]),
          getDataSource: jasmine.createSpy('getDataSource').and.returnValue({
            store: jasmine.createSpy('store').and.returnValue({
              push: jasmine.createSpy('push'),
            }),
          }),
          refresh: jasmine.createSpy('refresh').and.returnValue(<any>Promise.resolve()),
        },
        data: {
          items: [areaNode],
          key: groupingKey,
        },
        row: {
          isExpanded: true,
        },
      };

      const rowId = '1234';
      Guid.create = jasmine.createSpy('create').and.returnValue(rowId);
      const forestId = areaNode.forestId;
      component.extensionMethods = {
        customerForestId: forestId,
      };

      const expectedNewRowInfo = {
        id: rowId,
        treeId: areaNode.treeId,
        treeName: groupingKey,
        forestId: forestId,
        isNewNode: true,
      };

      component.onAddRowClick(groupingInfo);
      tick();

      expect(groupingInfo.component.beginUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.endUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.editRow).toHaveBeenCalledWith(newRowIndex);
      expect(groupingInfo.component.getSelectedRowsData).toHaveBeenCalled();

      const pushSpy = groupingInfo.component.getDataSource().store().push;
      expect(pushSpy).toHaveBeenCalledTimes(2);
      expect(pushSpy.calls.all()[0].args[0]).toEqual([{ type: 'insert', data: expectedNewRowInfo, key: rowId }]);
      expect(pushSpy.calls.all()[1].args[0]).toEqual([{ type: 'remove', key: selectedNewRowKey }]);
    }));
  });
});
