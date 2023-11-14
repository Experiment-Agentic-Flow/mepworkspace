import { Component } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  DevextremeTestDoublesModule,
  DxDataGridTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MEPGridOptionsDirective } from './mep-grid-options.directive';

@Component({
  template: ` <dx-data-grid [mepGridOptions]="gridOptions"></dx-data-grid> `,
})
class WrapperComponent {
  gridOptions;
}
describe('MEPGridOptionsDirective', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      declarations: [WrapperComponent, MEPGridOptionsDirective],
    }).compileComponents();
  }));

  it('should set the grid option for the dx data grid', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.gridOptions = { stateStoring: {} };
    const dxGrid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent))
      .componentInstance as DxDataGridTestDoubleComponent;
    dxGrid.instance.option = jasmine.createSpy('option');
    fixture.detectChanges();

    expect(dxGrid.instance.option).toHaveBeenCalled();
  });

  describe('Grid state storing', () => {
    describe('Configuration', () => {
      it('should allow saving of column visibility when the default column picker is not enabled', () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          columns: [],
          stateStoring: {
            storageKey: 'storage-key',
          },
        };
        fixture.componentInstance.gridOptions = gridOptions;
        fixture.detectChanges();
        expect((gridOptions.stateStoring as any).ignoreColumnOptionNames).toEqual([]);
      });
    });

    describe('Loading existing state', () => {
      it('should load the existing grid state for the specified key', () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          columns: [],
          stateStoring: {
            storageKey: 'storage-key',
            customLoad: () => {
              return undefined;
            },
          },
        };
        fixture.componentInstance.gridOptions = gridOptions;
        const storedGridState = { showBorders: true };
        window.localStorage.getItem = jasmine
          .createSpy('getItem')
          .withArgs('storage-key')
          .and.returnValue(JSON.stringify(storedGridState));
        fixture.detectChanges();

        const gridState = gridOptions.stateStoring.customLoad();
        expect(gridState).toEqual({ showBorders: true });
      });

      it('should load the existing grid state when there is no column state', () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          columns: [],
          stateStoring: {
            storageKey: 'storage-key',
            customLoad: () => {
              return undefined;
            },
          },
        };
        fixture.componentInstance.gridOptions = gridOptions;
        const storedGridState = { showBorders: true };
        window.localStorage.getItem = jasmine.createSpy('getItem').and.returnValue(JSON.stringify(storedGridState));
        fixture.detectChanges();

        const gridState = gridOptions.stateStoring.customLoad();
        expect(gridState).toEqual({ showBorders: true });
      });

      it('should load the existing grid state when there have been no changes to the columns', () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          columns: [],
          stateStoring: {
            storageKey: 'storage-key',
            customLoad: () => {
              return undefined;
            },
          },
        };
        fixture.componentInstance.gridOptions = gridOptions;
        const storedGridState = { showBorders: true, columns: [] };
        window.localStorage.getItem = jasmine.createSpy('getItem').and.returnValue(JSON.stringify(storedGridState));
        fixture.detectChanges();

        const gridState = gridOptions.stateStoring.customLoad();
        expect(gridState).toEqual({ showBorders: true, columns: [] });
      });

      it('should NOT load the existing grid state if the grid state is already defined', () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          columns: [],
          stateStoring: {
            storageKey: 'storage-key',
            customLoad: () => {
              return {};
            },
            customSave: (state: any) => {},
          },
        };
        fixture.componentInstance.gridOptions = gridOptions;
        const storedGridState = { showBorders: true };
        window.localStorage.getItem = jasmine
          .createSpy('getItem')
          .withArgs('storage-key')
          .and.returnValue(JSON.stringify(storedGridState));
        fixture.detectChanges();

        const gridState = gridOptions.stateStoring.customLoad();
        expect(gridState).not.toEqual({ showBorders: true });
      });

      it('should NOT load the existing grid state when columns have been added', () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          columns: [{ dataField: 'field-1' }, { dataField: 'field-2' }],
          stateStoring: {
            storageKey: 'storage-key',
            customLoad: () => {
              return undefined;
            },
          },
        };
        fixture.componentInstance.gridOptions = gridOptions;
        const storedGridState = { showBorders: true, columns: [{ dataField: 'field-1' }] };
        window.localStorage.getItem = jasmine.createSpy('getItem').and.returnValue(JSON.stringify(storedGridState));
        fixture.detectChanges();

        const gridState = gridOptions.stateStoring.customLoad();
        expect(gridState).toBeUndefined();
      });

      it('should NOT load the existing grid state when columns have been removed', () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          columns: [{ dataField: 'field-1' }],
          stateStoring: {
            storageKey: 'storage-key',
            customLoad: () => {
              return undefined;
            },
          },
        };
        fixture.componentInstance.gridOptions = gridOptions;
        const storedGridState = { showBorders: true, columns: [{ dataField: 'field-1' }, { dataField: 'field-2' }] };
        window.localStorage.getItem = jasmine.createSpy('getItem').and.returnValue(JSON.stringify(storedGridState));
        fixture.detectChanges();

        const gridState = gridOptions.stateStoring.customLoad();
        expect(gridState).toBeUndefined();
      });

      it('should NOT load the existing grid state when columns have been removed as well as added', () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          columns: [{ dataField: 'field-2' }, { dataField: 'field-3' }],
          stateStoring: {
            storageKey: 'storage-key',
            customLoad: () => {
              return undefined;
            },
          },
        };
        fixture.componentInstance.gridOptions = gridOptions;
        const storedGridState = { showBorders: true, columns: [{ dataField: 'field-1' }, { dataField: 'field-2' }] };
        window.localStorage.getItem = jasmine.createSpy('getItem').and.returnValue(JSON.stringify(storedGridState));
        fixture.detectChanges();

        const gridState = gridOptions.stateStoring.customLoad();
        expect(gridState).toBeUndefined();
      });

      it('should NOT load the existing grid state when storage not have state info ', () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          columns: [{ dataField: 'field-2' }, { dataField: 'field-3' }],
          stateStoring: {
            storageKey: 'storage-key',
            customLoad: () => {
              return undefined;
            },
          },
        };
        fixture.componentInstance.gridOptions = gridOptions;
        const storedGridState = { showBorders: true, columns: [{ dataField: 'field-1' }, { dataField: 'field-2' }] };
        window.localStorage.getItem = jasmine.createSpy('getItem').and.returnValue(null);
        fixture.detectChanges();

        const gridState = gridOptions.stateStoring.customLoad();
        expect(gridState).toBeUndefined();
      });

      it('should load the existing grid state without page index', () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          columns: [],
          stateStoring: {
            storageKey: 'storage-key',
            customLoad: () => {
              return undefined;
            },
          },
        };
        fixture.componentInstance.gridOptions = gridOptions;
        const storedGridState = { showBorders: true, pageIndex: 10 };
        window.localStorage.getItem = jasmine
          .createSpy('getItem')
          .withArgs('storage-key')
          .and.returnValue(JSON.stringify(storedGridState));
        fixture.detectChanges();

        const gridState = gridOptions.stateStoring.customLoad();
        expect(gridState).toEqual({ showBorders: true });
      });
    });

    describe('Saving current state', () => {
      it('should save the grid state using the specfied key', () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          stateStoring: {
            storageKey: 'storage-key',
            customSave: (state: any) => {},
          },
        };
        fixture.componentInstance.gridOptions = gridOptions;
        fixture.detectChanges();

        window.localStorage.setItem = jasmine.createSpy('setItem');
        gridOptions.stateStoring.customSave({ showBorders: true });
        expect(window.localStorage.setItem).toHaveBeenCalledWith('storage-key', JSON.stringify({ showBorders: true }));
      });

      it('should NOT save the grid state if the grid state is already defined', () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          stateStoring: {
            storageKey: 'storage-key',
            customLoad: () => {
              return {};
            },
            customSave: (state: any) => {},
          },
        };
        fixture.componentInstance.gridOptions = gridOptions;
        fixture.detectChanges();

        window.localStorage.setItem = jasmine.createSpy('setItem');
        gridOptions.stateStoring.customSave({ showBorders: true });
        expect(window.localStorage.setItem).not.toHaveBeenCalledWith(
          'storage-key',
          JSON.stringify({ showBorders: true })
        );
      });

      it('should NOT save the selected rows', () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          stateStoring: {
            storageKey: 'storage-key',
            customSave: (state: any) => {},
          },
        };
        fixture.componentInstance.gridOptions = gridOptions;
        fixture.detectChanges();

        window.localStorage.setItem = jasmine.createSpy('setItem');
        gridOptions.stateStoring.customSave({ showBorders: true, selectedRowKeys: [] });
        expect(window.localStorage.setItem).toHaveBeenCalledWith('storage-key', JSON.stringify({ showBorders: true }));
      });

      it('should NOT save the search text', () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          stateStoring: {
            storageKey: 'storage-key',
            customSave: (state: any) => {},
          },
        };
        fixture.componentInstance.gridOptions = gridOptions;
        fixture.detectChanges();

        window.localStorage.setItem = jasmine.createSpy('setItem');
        gridOptions.stateStoring.customSave({ showBorders: true, searchText: [] });
        expect(window.localStorage.setItem).toHaveBeenCalledWith('storage-key', JSON.stringify({ showBorders: true }));
      });

      it('should NOT save the page index in grid state', () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          stateStoring: {
            storageKey: 'storage-key',
            customSave: (state: any) => {},
          },
        };
        fixture.componentInstance.gridOptions = gridOptions;
        fixture.detectChanges();

        window.localStorage.setItem = jasmine.createSpy('setItem');
        gridOptions.stateStoring.customSave({ showBorders: true, pageIndex: 10 });
        expect(window.localStorage.setItem).toHaveBeenCalledWith('storage-key', JSON.stringify({ showBorders: true }));
      });
    });
  });

  describe('Configure mepGridOptions with onEditorPreparing', () => {
    it('should set onEditorPreparing event handler when editing mode is cell', () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const gridOptions = {
        stateStoring: {},
        editing: {
          mode: 'cell',
        },
      };
      fixture.componentInstance.gridOptions = gridOptions;
      const dxGrid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent))
        .componentInstance as DxDataGridTestDoubleComponent;
      dxGrid.instance.on = jasmine.createSpy('on');
      fixture.detectChanges();

      expect(dxGrid.instance.on).toHaveBeenCalledWith('editorPreparing', jasmine.any(Function));
    });
  });

  describe('onEditorPreparing', () => {
    it('should set the onFocusOut event handler when the editor parentType is a dataRow', () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const gridOptions = {
        stateStoring: {},
        editing: {
          mode: 'cell',
        },
      };
      fixture.componentInstance.gridOptions = gridOptions;
      const dxGrid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent))
        .componentInstance as DxDataGridTestDoubleComponent;
      let editorPreparingCallback;
      dxGrid.instance.on = jasmine.createSpy('on').and.callFake((eventName, eventCallback) => {
        editorPreparingCallback = eventCallback;
      });
      fixture.detectChanges();

      const event = {
        parentType: 'dataRow',
        editorOptions: { onFocusOut: undefined },
      };
      editorPreparingCallback(event);
      expect(event.editorOptions.onFocusOut).toBeDefined();
    });

    [true, false].forEach((testValue) => {
      it(`should${testValue ? ' ' : ' not '}call saveEditData when component hasEditData`, () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          stateStoring: {},
          editing: {
            mode: 'cell',
          },
        };
        fixture.componentInstance.gridOptions = gridOptions;
        const dxGrid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent))
          .componentInstance as DxDataGridTestDoubleComponent;
        let editorPreparingCallback;
        dxGrid.instance.on = jasmine.createSpy('on').and.callFake((eventName, eventCallback) => {
          editorPreparingCallback = eventCallback;
        });
        fixture.detectChanges();

        const event = {
          parentType: 'dataRow',
          editorOptions: { onFocusOut: jasmine.createSpy('onFocusOut').and.callThrough() },
          component: {
            hasEditData: () => {
              return testValue;
            },
            saveEditData: jasmine.createSpy('saveEditData'),
          },
        };
        editorPreparingCallback(event);
        event.editorOptions.onFocusOut({});
        testValue
          ? expect(event.component.saveEditData).toHaveBeenCalled()
          : expect(event.component.saveEditData).not.toHaveBeenCalled();
      });
    });
  });
});
