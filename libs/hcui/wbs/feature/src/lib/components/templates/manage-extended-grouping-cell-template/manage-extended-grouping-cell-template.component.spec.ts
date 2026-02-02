import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DxTemplateDirective } from 'devextreme-angular';
import { Guid } from 'guid-typescript';
import { MockDirective } from 'ng-mocks';
import { ManageExtendedGroupingCellTemplateComponent } from './manage-extended-grouping-cell-template.component';

describe('WbsExtendedGroupingCellTemplateComponent', () => {
  let component: ManageExtendedGroupingCellTemplateComponent;
  let fixture: ComponentFixture<ManageExtendedGroupingCellTemplateComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ManageExtendedGroupingCellTemplateComponent, MockDirective(DxTemplateDirective)],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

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
      const treeName = 'Area';
      const areaNode = {
        forestId: 'forestId',
        id: 'idArea1',
        nodeName: 'Area 1',
        treeId: 'areaTreeId',
        treeName: treeName,
        color: 'blue',
        isSelected: false,
      };
      const newRowIndex = 1;
      const groupingInfo = {
        component: {
          beginUpdate: jest.fn(),
          endUpdate: jest.fn(),
          getCellElement() {
            return {
              click() {},
            };
          },
          getRowIndexByKey: jest.fn().mockReturnValue(newRowIndex),
          selectRows: jest.fn(),
          getVisibleRows: jest.fn().mockReturnValue([]),
          refresh: jest.fn().mockResolvedValue(<any>Promise.resolve()),
          expandRow: jest.fn().mockResolvedValue(<any>Promise.resolve()),
          option: jest.fn().mockReturnValue([]),
          cancelEditData: jest.fn(),
          hasEditData: jest.fn().mockReturnValue(false),
        },
        data: {
          collapsedItems: [areaNode],
          items: null,
          key: treeName,
        },
        row: {
          isExpanded: false,
        },
      };

      const rowId = '1234';
      Guid.create = jest.fn().mockReturnValue(rowId);
      const forestId = areaNode.forestId;
      component.extensionMethods = {
        customerForestId: forestId,
      };

      const expectedNewRowInfo = {
        id: rowId,
        treeId: areaNode.treeId,
        treeName: treeName,
        forestId: forestId,
        color: areaNode.color,
        isNewNode: true,
      };

      component.onAddRowClick(groupingInfo);
      tick();

      expect(groupingInfo.component.beginUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.endUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.expandRow).toHaveBeenCalled();
      expect(groupingInfo.component.getVisibleRows).toHaveBeenCalled();

      const optionSpy = groupingInfo.component.option;
      expect(optionSpy).toHaveBeenCalledTimes(3);
      expect(optionSpy.mock.calls[0][0]).toEqual('editing.changes');
      expect(optionSpy.mock.calls[1][0]).toEqual('editing.changes');
      expect(optionSpy.mock.calls[1][1][0]).toEqual({
        type: 'insert',
        data: expectedNewRowInfo,
        key: rowId,
        insertAfterKey: areaNode.id,
      });
      expect(optionSpy.mock.calls[2][0]).toEqual('editing.editRowKey');
      expect(optionSpy.mock.calls[2][1]).toEqual(rowId);
      expect(groupingInfo.component.cancelEditData).not.toHaveBeenCalled();
    }));

    it('should update the row and set it to edit mode for the correct category when is a placeholder row', fakeAsync(() => {
      const areaNode = {
        forestId: 'forestId',
        id: 'idArea1',
        nodeName: 'Area 1',
        treeId: 'areaTreeId',
        color: 'red',
        isPlaceholderRow: true,
      };
      const treeName = 'Area';
      const newRowIndex = 1;
      const groupingInfo = {
        component: {
          beginUpdate: jest.fn(),
          endUpdate: jest.fn(),
          getCellElement() {
            return {
              click() {},
            };
          },
          getVisibleRows: jest.fn().mockReturnValue([]),
          getRowIndexByKey: jest.fn().mockReturnValue(newRowIndex),
          option: jest.fn().mockReturnValue([]),
          selectRows: jest.fn(),
          refresh: jest.fn().mockReturnValue(Promise.resolve()),
          expandRow: jest.fn().mockReturnValue(Promise.resolve()),
          cancelEditData: jest.fn(),
          hasEditData: jest.fn().mockReturnValue(true),
        },
        data: {
          collapsedItems: [areaNode],
          items: null,
          key: treeName,
        },
        row: {
          isExpanded: false,
        },
      };

      Guid.create = jest.fn().mockReturnValue(areaNode.id);
      const forestId = areaNode.forestId;
      component.extensionMethods = {
        customerForestId: forestId,
      };

      const expectedNewRowInfo = {
        id: areaNode.id,
        treeId: areaNode.treeId,
        treeName: treeName,
        forestId: forestId,
        isNewNode: true,
        nodeName: '',
        color: areaNode.color,
        isPlaceholderRow: true,
      };

      component.onAddRowClick(groupingInfo);
      tick();

      expect(groupingInfo.component.beginUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.endUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.expandRow).toHaveBeenCalled();

      const optionSpy = groupingInfo.component.option;
      expect(optionSpy.mock.calls[0][0]).toEqual('editing.changes');
      expect(optionSpy.mock.calls[1][0]).toEqual('editing.changes');
      expect(optionSpy.mock.calls[1][1]).toEqual([
        {
          type: 'update',
          data: expectedNewRowInfo,
          key: areaNode.id,
          insertAfterKey: areaNode.id,
        },
      ]);
      expect(optionSpy.mock.calls[2][0]).toEqual('editing.editRowKey');
      expect(optionSpy.mock.calls[2][1]).toEqual(areaNode.id);
      expect(groupingInfo.component.cancelEditData).toHaveBeenCalled();
    }));

    it('should update the placeholder row for the previous selected category when adding a new node to another empty category', fakeAsync(() => {
      const forestId = 'forestId';
      const placeholderPhaseCategory = {
        data: {
          id: '321',
          treeId: 'phaseTreeId',
          treeName: 'Phase',
          forestId: forestId,
          color: 'blue',
          isPlaceholderRow: true,
          isNewNode: true,
        },
      };
      const selectedRowsData = [placeholderPhaseCategory];
      const treeName = 'Area';
      const placeholderAreaCategory = {
        id: '1234',
        treeId: 'areaTreeId',
        treeName: treeName,
        forestId: forestId,
        nodeName: 'nodeName',
        color: 'red',
        isPlaceholderRow: true,
      };
      const newRowIndex = 0;
      const groupingInfo = {
        component: {
          beginUpdate: jest.fn(),
          endUpdate: jest.fn(),
          getCellElement() {
            return {
              click() {},
            };
          },
          getRowIndexByKey: jest.fn().mockReturnValue(newRowIndex),
          getVisibleRows: jest.fn().mockReturnValue(selectedRowsData),
          option: jest.fn().mockReturnValue([]),
          hasEditData: jest.fn(),
        },
        data: {
          items: [placeholderAreaCategory],
          key: treeName,
        },
        row: {
          isExpanded: true,
        },
      };
      component.extensionMethods = {
        customerForestId: forestId,
      };

      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translocoService, 'translate').mockReturnValue('nodeName');

      const expectedNewRowInfo = {
        id: placeholderAreaCategory.id,
        treeId: placeholderAreaCategory.treeId,
        treeName: treeName,
        forestId: forestId,
        nodeName: '',
        color: placeholderAreaCategory.color,
        isNewNode: true,
        isPlaceholderRow: true,
      };
      const expectedPlaceholderPhaseCategory = {
        id: placeholderPhaseCategory.data.id,
        treeId: placeholderPhaseCategory.data.treeId,
        treeName: placeholderPhaseCategory.data.treeName,
        forestId: forestId,
        nodeName: 'nodeName',
        color: placeholderPhaseCategory.data.color,
        isPlaceholderRow: true,
      };

      component.onAddRowClick(groupingInfo);
      tick();

      expect(groupingInfo.component.beginUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.endUpdate).toHaveBeenCalled();
      expect(translateSpy).toHaveBeenCalled();

      const optionSpy = groupingInfo.component.option;
      expect(optionSpy).toHaveBeenCalledTimes(5);
      expect(optionSpy.mock.calls[0][0]).toEqual('editing.changes');
      expect(optionSpy.mock.calls[1][0]).toEqual('editing.changes');
      expect(optionSpy.mock.calls[1][1][0]).toEqual({
        type: 'update',
        data: expectedNewRowInfo,
        key: expectedNewRowInfo.id,
        insertAfterKey: placeholderAreaCategory.id,
      });
      expect(optionSpy.mock.calls[2][0]).toEqual('editing.editRowKey');
      expect(optionSpy.mock.calls[2][1]).toEqual(expectedNewRowInfo.id);
      expect(optionSpy.mock.calls[3][0]).toEqual('editing.changes');
      expect(optionSpy.mock.calls[4][0]).toEqual('editing.changes');
      expect(optionSpy.mock.calls[4][1][0]).toEqual({
        type: 'update',
        data: expectedPlaceholderPhaseCategory,
        key: expectedPlaceholderPhaseCategory.id,
      });
    }));

    [[], [null], [{ data: { id: '321', treeId: '1_Phase', treeName: 'Phase', isNewNode: false } }]].forEach(
      (selectedRowsData) => {
        it('should add a new row to the correct category when the grouping row is already expanded', fakeAsync(() => {
          const treeName = 'Area';
          const areaNode = {
            forestId: 'forestId',
            id: 'idArea1',
            nodeName: 'Area 1',
            treeId: 'areaTreeId',
            treeName: treeName,
            color: 'blue',
            isSelected: false,
          };
          const newRowIndex = 1;
          const groupingInfo = {
            component: {
              beginUpdate: jest.fn(),
              endUpdate: jest.fn(),
              getCellElement() {
                return {
                  click() {},
                };
              },
              getRowIndexByKey: jest.fn().mockReturnValue(newRowIndex),
              getVisibleRows: jest.fn().mockReturnValue(selectedRowsData),
              option: jest.fn().mockReturnValue([]),
              hasEditData: jest.fn(),
            },
            data: {
              items: [areaNode],
              key: treeName,
            },
            row: {
              isExpanded: true,
            },
          };

          const rowId = '1234';
          Guid.create = jest.fn().mockReturnValue(rowId);
          const forestId = areaNode.forestId;
          component.extensionMethods = {
            customerForestId: forestId,
          };

          const expectedNewRowInfo = {
            id: rowId,
            treeId: areaNode.treeId,
            treeName: treeName,
            forestId: forestId,
            color: areaNode.color,
            isNewNode: true,
          };

          component.onAddRowClick(groupingInfo);
          tick();

          expect(groupingInfo.component.beginUpdate).toHaveBeenCalled();
          expect(groupingInfo.component.endUpdate).toHaveBeenCalled();

          const optionSpy = groupingInfo.component.option;
          expect(optionSpy).toHaveBeenCalledTimes(3);
          expect(optionSpy.mock.calls[0][0]).toEqual('editing.changes');
          expect(optionSpy.mock.calls[1][0]).toEqual('editing.changes');
          expect(optionSpy.mock.calls[1][1][0]).toEqual({
            type: 'insert',
            data: expectedNewRowInfo,
            key: '1234',
            insertAfterKey: areaNode.id,
          });
          expect(optionSpy.mock.calls[2][0]).toEqual('editing.editRowKey');
          expect(optionSpy.mock.calls[2][1]).toEqual('1234');
        }));
      }
    );

    it('should update the placeholder row to editing state when the grouping row is already expanded and the category has only the placeholder row', fakeAsync(() => {
      const treeName = 'Phase';
      const treeId = '1_Phase';
      const forestId = 'forestId';
      const placeholderRow = {
        id: '321',
        treeId: treeId,
        treeName: treeName,
        forestId: forestId,
        nodeName: 'nodeName',
        color: 'blue',
        isNewNode: false,
        isPlaceholderRow: true,
      };
      const selectedRowsData = [placeholderRow];
      const newRowIndex = 0;
      const groupingInfo = {
        component: {
          beginUpdate: jest.fn(),
          endUpdate: jest.fn(),
          getCellElement() {
            return {
              click() {},
            };
          },
          getRowIndexByKey: jest.fn().mockReturnValue(newRowIndex),
          getVisibleRows: jest.fn().mockReturnValue(selectedRowsData),
          option: jest.fn().mockReturnValue([]),
          hasEditData: jest.fn(),
        },
        data: {
          items: [placeholderRow],
          key: treeName,
        },
        row: {
          isExpanded: true,
        },
      };

      component.extensionMethods = {
        customerForestId: forestId,
      };

      const expectedNewRowInfo = {
        id: placeholderRow.id,
        treeId: treeId,
        treeName: treeName,
        forestId: forestId,
        nodeName: '',
        color: placeholderRow.color,
        isNewNode: true,
        isPlaceholderRow: true,
      };

      component.onAddRowClick(groupingInfo);
      tick();

      expect(groupingInfo.component.beginUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.endUpdate).toHaveBeenCalled();

      const optionSpy = groupingInfo.component.option;
      expect(optionSpy).toHaveBeenCalledTimes(3);
      expect(optionSpy.mock.calls[0][0]).toEqual('editing.changes');
      expect(optionSpy.mock.calls[1][0]).toEqual('editing.changes');
      expect(optionSpy.mock.calls[1][1][0]).toEqual({
        type: 'update',
        data: expectedNewRowInfo,
        key: placeholderRow.id,
        insertAfterKey: placeholderRow.id,
      });
      expect(optionSpy.mock.calls[2][0]).toEqual('editing.editRowKey');
      expect(optionSpy.mock.calls[2][1]).toEqual(placeholderRow.id);
    }));

    it('should add a new row to the correct category and remove the previous selected new row if isNewNode is true', fakeAsync(() => {
      const treeName = 'Area';
      const areaNode = {
        forestId: 'forestId',
        id: 'idArea1',
        nodeName: 'Area 1',
        treeId: 'areaTreeId',
        treeName: treeName,
        color: 'blue',
        isSelected: false,
      };

      const newRowIndex = 1;
      const selectedNewRowKey = '12';
      const selectedNewRow = [
        {
          data: {
            id: selectedNewRowKey,
            treeId: '1_Phase',
            treeName: 'Phase',
            isNewNode: true,
          },
        },
      ];
      const groupingInfo = {
        component: {
          beginUpdate: jest.fn(),
          endUpdate: jest.fn(),
          getCellElement() {
            return {
              click() {},
            };
          },
          getRowIndexByKey: jest.fn().mockReturnValue(newRowIndex),
          deleteRow: jest.fn(),
          getVisibleRows: jest.fn().mockReturnValue(selectedNewRow),
          option: jest.fn().mockReturnValue([]),
          hasEditData: jest.fn(),
        },
        data: {
          items: [areaNode],
          key: treeName,
        },
        row: {
          isExpanded: true,
        },
      };

      const rowId = '1234';
      Guid.create = jest.fn().mockReturnValue(rowId);
      const forestId = areaNode.forestId;
      component.extensionMethods = {
        customerForestId: forestId,
      };

      const expectedNewRowInfo = {
        id: rowId,
        forestId: forestId,
        treeId: areaNode.treeId,
        treeName: treeName,
        color: areaNode.color,
        isNewNode: true,
      };

      component.onAddRowClick(groupingInfo);
      tick();

      expect(groupingInfo.component.beginUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.endUpdate).toHaveBeenCalled();
      expect(groupingInfo.component.deleteRow).toHaveBeenCalledWith(newRowIndex);

      const optionSpy = groupingInfo.component.option;
      expect(optionSpy).toHaveBeenCalledTimes(3);
      expect(optionSpy.mock.calls[0][0]).toEqual('editing.changes');
      expect(optionSpy.mock.calls[1][0]).toEqual('editing.changes');
      expect(optionSpy.mock.calls[1][1][0]).toEqual({
        type: 'insert',
        data: expectedNewRowInfo,
        key: rowId,
        insertAfterKey: areaNode.id,
      });
      expect(optionSpy.mock.calls[2][0]).toEqual('editing.editRowKey');
      expect(optionSpy.mock.calls[2][1]).toEqual(rowId);
    }));
  });
});
