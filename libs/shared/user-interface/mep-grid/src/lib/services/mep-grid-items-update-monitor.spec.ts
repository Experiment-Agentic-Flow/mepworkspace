import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { take } from 'rxjs/operators';
import { MepGridItemsUpdateMonitor, UPDATE_STATUS } from './mep-grid-items-update-monitor';

describe('MepGridItemsUpdateMonitor', () => {
  let itemsUpdateMonitor: MepGridItemsUpdateMonitor;

  beforeEach(async () => {
    itemsUpdateMonitor = TestBed.inject(MepGridItemsUpdateMonitor);
  });

  it('should be created', () => {
    expect(itemsUpdateMonitor).toBeTruthy();
  });

  it('setUpdateStatusItemsGrid should set the status of the update', (done) => {
    itemsUpdateMonitor.setUpdateStatusItemsGrid(UPDATE_STATUS.updateCompleted);

    itemsUpdateMonitor.updateStatusItemsGrid$.pipe(take(1)).subscribe((value) => {
      expect(value).toBe(UPDATE_STATUS.updateCompleted);
      done();
    });
  });

  describe('Update status Items Grid', () => {
    [null, undefined].forEach((testData) => {
      it(`should set status on updateFailure if grid is ${testData}`, () => {
        let setUpdateStatusItemsGridSpy = spyOn(itemsUpdateMonitor, 'setUpdateStatusItemsGrid');
        itemsUpdateMonitor.updateMepGridItemData(testData);

        expect(setUpdateStatusItemsGridSpy).toHaveBeenCalledOnceWith(UPDATE_STATUS.updateFailure);
      });
    });

    it('should set status on updateCompleted if no data in the grid has changed', () => {
      const setUpdateStatusItemsGridSpy = spyOn(itemsUpdateMonitor, 'setUpdateStatusItemsGrid');
      const dataGrid = {
        saveEditData: () => {},
        hasEditData: () => false,
      } as any;
      itemsUpdateMonitor.updateMepGridItemData(dataGrid);

      expect(setUpdateStatusItemsGridSpy).toHaveBeenCalledOnceWith(UPDATE_STATUS.updateCompleted);
    });

    it('should set status updateFailure if the entered data is invalid', fakeAsync(() => {
      itemsUpdateMonitor.setUpdateStatusItemsGrid(UPDATE_STATUS.updateNeeded);

      const dataGrid = {
        saveEditData: () => Promise.resolve({}),
        hasEditData: () => {},
      } as any;
      const setUpdateStatusItemsGridSpy = spyOn(itemsUpdateMonitor, 'setUpdateStatusItemsGrid');
      const hasEditDataSpy = spyOn(dataGrid, 'hasEditData').and.returnValue(true);

      itemsUpdateMonitor.updateMepGridItemData(dataGrid);
      tick(50);

      expect(hasEditDataSpy).toHaveBeenCalled();
      expect(setUpdateStatusItemsGridSpy).toHaveBeenCalledOnceWith(UPDATE_STATUS.updateFailure);
    }));

    it('should set status updateCompleted if the entered data is valid and the update of the grid is successful', fakeAsync(() => {
      itemsUpdateMonitor.setUpdateStatusItemsGrid(UPDATE_STATUS.updateNeeded);

      const dataGrid = {
        saveEditData: () => Promise.resolve({}),
        hasEditData: () => {},
      } as any;
      const setUpdateStatusItemsGridSpy = spyOn(itemsUpdateMonitor, 'setUpdateStatusItemsGrid');
      const hasEditDataSpy = spyOn(dataGrid, 'hasEditData').and.returnValues(true, false);

      itemsUpdateMonitor.updateMepGridItemData(dataGrid);
      tick(50);

      expect(hasEditDataSpy).toHaveBeenCalled();
      expect(setUpdateStatusItemsGridSpy).toHaveBeenCalledOnceWith(UPDATE_STATUS.updateCompleted);
    }));
  });
});
