import { TestBed } from '@angular/core/testing';
import { AssemblyItemsUpdateMonitor, UPDATE_STATUS } from './assembly-items-update-monitor';
import { take } from 'rxjs/operators';

describe('AssemblyItemsUpdateMonitor', () => {
  let assemblyItemsUpdateMonitor: AssemblyItemsUpdateMonitor;

  beforeEach(() => {
    assemblyItemsUpdateMonitor = TestBed.inject(AssemblyItemsUpdateMonitor);
  });

  it('should be created', () => {
    expect(assemblyItemsUpdateMonitor).toBeTruthy();
  });

  it('setUpdateStatusAssemblyItemsGrid should set the status of the update', (done) => {
    assemblyItemsUpdateMonitor.setUpdateStatusAssemblyItemsGrid(UPDATE_STATUS.updateCompleted);

    assemblyItemsUpdateMonitor.updateStatusAssemblyItemsGrid$.pipe(take(1)).subscribe((value) => {
      expect(value).toBe(UPDATE_STATUS.updateCompleted);
      done();
    });
  });
});
