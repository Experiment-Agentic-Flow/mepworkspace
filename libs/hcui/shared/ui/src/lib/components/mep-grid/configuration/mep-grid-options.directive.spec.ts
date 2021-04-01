import { Component } from '@angular/core';
import { async, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DevextremeTestDoublesModule, DxDataGridTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { MEPGridOptionsDirective } from './mep-grid-options.directive';

@Component({
  template: `
      <dx-data-grid [mepGridOptions]="gridOptions"></dx-data-grid>
    `
})
class WrapperComponent {
  gridOptions;
}
describe('MEPGridOptionsDirective', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule
      ],
      declarations: [
        WrapperComponent,
        MEPGridOptionsDirective,
      ],
    })
      .compileComponents();
  }));

  it('should set the grid option for the dx data grid', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const expectedDelayBetweenChangeAndSave = 10;
    fixture.componentInstance.gridOptions = { stateStoring: {} };
    const dxGrid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent)).componentInstance as DxDataGridTestDoubleComponent;
    dxGrid.instance.option = jasmine.createSpy('option');
    fixture.detectChanges();

    expect(dxGrid.instance.option).toHaveBeenCalled();
    expect(fixture.componentInstance.gridOptions.stateStoring.savingTimeout).toEqual(expectedDelayBetweenChangeAndSave);
  });

  describe('grid state storing', () => {
    describe('loading', () => {
      it('should load the existing grid state for the specfied key when columns have not changed', () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          columns: [],
          stateStoring: {
            storageKey: 'storage-key',
            customLoad: () => { return undefined }
          }
        };
        fixture.componentInstance.gridOptions = gridOptions;
        const storedGridState = { showBorders: true, columns: [] }
        window.localStorage.getItem = jasmine.createSpy('getItem').withArgs('storage-key').and.returnValue(JSON.stringify(storedGridState))
        fixture.detectChanges();

        const gridState = gridOptions.stateStoring.customLoad()
        expect(gridState).toEqual({ showBorders: true, columns: [] })
      });

      it('should load the existing grid state for the specfied key when there is no column state', () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          stateStoring: {
            storageKey: 'storage-key',
            customLoad: () => { return undefined }
          }
        };
        fixture.componentInstance.gridOptions = gridOptions;
        const storedGridState = { showBorders: true }
        window.localStorage.getItem = jasmine.createSpy('getItem').withArgs('storage-key').and.returnValue(JSON.stringify(storedGridState))
        fixture.detectChanges();

        const gridState = gridOptions.stateStoring.customLoad()
        expect(gridState).toEqual({ showBorders: true })
      });

      it('should NOT load the existing grid state for the specfied key when columns have changed', () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          columns: [{ dataField: 'id' }],
          stateStoring: {
            storageKey: 'storage-key',
            customLoad: () => { return undefined }
          }
        };
        fixture.componentInstance.gridOptions = gridOptions;
        const storedGridState = { showBorders: true, columns: [] };
        window.localStorage.getItem = jasmine.createSpy('getItem').withArgs('storage-key').and.returnValue(JSON.stringify(storedGridState))
        fixture.detectChanges();

        const gridState = gridOptions.stateStoring.customLoad();
        expect(gridState).toBeUndefined();
      });
    });

    describe('saving', () => {
      it('should save the grid state using the specfied key', () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          stateStoring: {
            storageKey: 'storage-key',
            customSave: (state: any) => { }
          }
        };
        fixture.componentInstance.gridOptions = gridOptions;
        fixture.detectChanges();

        window.localStorage.setItem = jasmine.createSpy('setItem');
        gridOptions.stateStoring.customSave({ showBorders: true })
        expect(window.localStorage.setItem).toHaveBeenCalledWith('storage-key', JSON.stringify({ showBorders: true }))
      });

      it('should NOT save the selected rows', () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          stateStoring: {
            storageKey: 'storage-key',
            customSave: (state: any) => { }
          }
        };
        fixture.componentInstance.gridOptions = gridOptions;
        fixture.detectChanges();

        window.localStorage.setItem = jasmine.createSpy('setItem');
        gridOptions.stateStoring.customSave({ showBorders: true, selectedRowKeys: [] })
        expect(window.localStorage.setItem).toHaveBeenCalledWith('storage-key', JSON.stringify({ showBorders: true }))
      });

      it('should NOT save the search text', () => {
        const fixture = TestBed.createComponent(WrapperComponent);
        const gridOptions = {
          stateStoring: {
            storageKey: 'storage-key',
            customSave: (state: any) => { }
          }
        };
        fixture.componentInstance.gridOptions = gridOptions;
        fixture.detectChanges();

        window.localStorage.setItem = jasmine.createSpy('setItem');
        gridOptions.stateStoring.customSave({ showBorders: true, searchText: [] })
        expect(window.localStorage.setItem).toHaveBeenCalledWith('storage-key', JSON.stringify({ showBorders: true }))
      });
    });
  });
});
