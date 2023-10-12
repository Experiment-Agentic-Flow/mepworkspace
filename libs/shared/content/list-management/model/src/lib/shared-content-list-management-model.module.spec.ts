import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedContentListManagementModelModule } from './shared-content-list-management-model.module';

describe('SharedContentListManagementModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentListManagementModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentListManagementModelModule).toBeDefined();
  });
});
