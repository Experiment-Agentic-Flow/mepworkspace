import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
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
          }
        }),
      ],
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
          beginUpdate: jasmine.createSpy('beginUpdate'),
          endUpdate: jasmine.createSpy('endUpdate'),
          getCellElement() {
            return {
              click() {},
            };
          },
          getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue(newRowIndex),
          selectRows: jasmine.createSpy('selectRows'),
          getVisibleRows: jasmine.createSpy('getVisibleRows').and.returnValue([]),
          refresh: jasmine.createSpy('refresh').and.returnValue(<any>Promise.resolve()),
          expandRow: jasmine.createSpy('expandRow').and.returnValue(Promise.resolve()),
          option: jasmine.createSpy('option').and.returnValue([]),
          cancelEditData: jasmine.createSpy('cancelEditData'),
          hasEditData: jasmine.createSpy('hasEditData').and.returnValue(false)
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
      Guid.create = jasmine.createSpy('create').and.returnValue(rowId);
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
      expect(optionSpy.calls.all()[0].args[0]).toEqual('editing.changes');
      expect(optionSpy.calls.all()[1].args[0]).toEqual('editing.changes', {
        type: 'insert',
        data: expectedNewRowInfo,
        key: rowId,
      });
      expect(optionSpy.calls.all()[2].args[0]).toEqual('editing.editRowKey', rowId);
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
          beginUpdate: jasmine.createSpy('beginUpdate'),
          endUpdate: jasmine.createSpy('endUpdate'),
          getCellElement() {
            return {
              click() {},
            };
          },
          getVisibleRows: jasmine.createSpy('getVisibleRows').and.returnValue([]),
          getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue(newRowIndex),
          option: jasmine.createSpy('option').and.returnValue([]),
          selectRows: jasmine.createSpy('selectRows'),
          refresh: jasmine.createSpy('refresh').and.returnValue(<any>Promise.resolve()),
          expandRow: jasmine.createSpy('expandRow').and.returnValue(Promise.resolve()),
          cancelEditData: jasmine.createSpy('cancelEditData'),
          hasEditData: jasmine.createSpy('hasEditData').and.returnValue(true)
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

      Guid.create = jasmine.createSpy('create').and.returnValue(areaNode.id);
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
      expect(optionSpy).toHaveBeenCalledTimes(3);
      expect(optionSpy.calls.all()[0].args[0]).toEqual('editing.changes');
      expect(optionSpy.calls.all()[1].args[0]).toEqual('editing.changes', {
        type: 'insert',
        data: expectedNewRowInfo,
        key: areaNode.id,
      });
      expect(optionSpy.calls.all()[2].args[0]).toEqual('editing.editRowKey', areaNode.id);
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
          beginUpdate: jasmine.createSpy('beginUpdate'),
          endUpdate: jasmine.createSpy('endUpdate'),
          getCellElement() {
            return {
              click() {},
            };
          },
          getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue(newRowIndex),
          getVisibleRows: jasmine.createSpy('getVisibleRows').and.returnValue(selectedRowsData),
          option: jasmine.createSpy('option').and.returnValue([]),
          hasEditData: jasmine.createSpy('hasEditData')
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
      const translateSpy = spyOn(translocoService, 'translate').and.returnValue('nodeName');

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
      expect(optionSpy.calls.all()[0].args[0]).toEqual('editing.changes');
      expect(optionSpy.calls.all()[1].args[0]).toEqual('editing.changes', {
        type: 'insert',
        data: expectedNewRowInfo,
        key: expectedNewRowInfo.id,
      });
      expect(optionSpy.calls.all()[2].args[0]).toEqual('editing.editRowKey', expectedNewRowInfo.id);
      expect(optionSpy.calls.all()[3].args[0]).toEqual('editing.changes');
      expect(optionSpy.calls.all()[4].args[0]).toEqual('editing.changes', {
        type: 'insert',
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
              beginUpdate: jasmine.createSpy('beginUpdate'),
              endUpdate: jasmine.createSpy('endUpdate'),
              getCellElement() {
                return {
                  click() {},
                };
              },
              getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue(newRowIndex),
              getVisibleRows: jasmine.createSpy('getVisibleRows').and.returnValue(selectedRowsData),
              option: jasmine.createSpy('option').and.returnValue([]),
              hasEditData: jasmine.createSpy('hasEditData')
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
          Guid.create = jasmine.createSpy('create').and.returnValue(rowId);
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
          expect(optionSpy.calls.all()[0].args[0]).toEqual('editing.changes');
          expect(optionSpy.calls.all()[1].args[0]).toEqual('editing.changes', {
            type: 'insert',
            data: expectedNewRowInfo,
            key: areaNode.id,
          });
          expect(optionSpy.calls.all()[2].args[0]).toEqual('editing.editRowKey', areaNode.id);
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
          beginUpdate: jasmine.createSpy('beginUpdate'),
          endUpdate: jasmine.createSpy('endUpdate'),
          getCellElement() {
            return {
              click() {},
            };
          },
          getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue(newRowIndex),
          getVisibleRows: jasmine.createSpy('getVisibleRows').and.returnValue(selectedRowsData),
          option: jasmine.createSpy('option').and.returnValue([]),
          hasEditData: jasmine.createSpy('hasEditData')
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
      expect(optionSpy.calls.all()[0].args[0]).toEqual('editing.changes');
      expect(optionSpy.calls.all()[1].args[0]).toEqual('editing.changes', {
        type: 'insert',
        data: expectedNewRowInfo,
        key: placeholderRow.id,
      });
      expect(optionSpy.calls.all()[2].args[0]).toEqual('editing.editRowKey', placeholderRow.id);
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
          beginUpdate: jasmine.createSpy('beginUpdate'),
          endUpdate: jasmine.createSpy('endUpdate'),
          getCellElement() {
            return {
              click() {},
            };
          },
          getRowIndexByKey: jasmine.createSpy('getRowIndexByKey').and.returnValue(newRowIndex),
          deleteRow: jasmine.createSpy('deleteRow'),
          getVisibleRows: jasmine.createSpy('getVisibleRows').and.returnValue(selectedNewRow),
          option: jasmine.createSpy('option').and.returnValue([]),
          hasEditData: jasmine.createSpy('hasEditData')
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
      Guid.create = jasmine.createSpy('create').and.returnValue(rowId);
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
      expect(optionSpy.calls.all()[0].args[0]).toEqual('editing.changes');
      expect(optionSpy.calls.all()[1].args[0]).toEqual('editing.changes', {
        type: 'insert',
        data: expectedNewRowInfo,
        key: rowId,
      });
      expect(optionSpy.calls.all()[2].args[0]).toEqual('editing.editRowKey', rowId);
    }));
  });
});
