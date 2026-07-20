import { waitForAsync, TestBed } from '@angular/core/testing';
import { SysqueToolbeltDataAccessModule } from './sysque-toolbelt-data-access.module';

describe('SysqueToolbeltDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SysqueToolbeltDataAccessModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(SysqueToolbeltDataAccessModule).toBeDefined();
  });
});
