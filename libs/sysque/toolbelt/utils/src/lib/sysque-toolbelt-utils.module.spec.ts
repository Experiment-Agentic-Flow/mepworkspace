import { waitForAsync, TestBed } from '@angular/core/testing';
import { SysqueToolbeltUtilsModule } from './sysque-toolbelt-utils.module';
import { DataInitializerService } from '../lib/sysque-backend/data-initializer.service';

describe('SysqueToolbeltUtilsModule', () => {
  const dataInitializerService = <DataInitializerService>{};

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SysqueToolbeltUtilsModule],
      providers: [
        { provide: DataInitializerService, useExisting: dataInitializerService },
      ],
    }).compileComponents();
  }));


  it('should have a module definition', () => {
    expect(SysqueToolbeltUtilsModule).toBeDefined();
  });
});