import { TestBed } from '@angular/core/testing';
import { take } from 'rxjs/operators';
import { MepGridItemsUpdateMonitor, UPDATE_STATUS } from './mep-grid-items-update-monitor';

describe('MepGridItemsUpdateMonitor', () => {
  let itemsUpdateMonitor: MepGridItemsUpdateMonitor;

  beforeEach(() => {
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
});
