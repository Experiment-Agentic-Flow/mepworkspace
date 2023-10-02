import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedContentListManagementDataAccessModule } from './shared-content-list-management-data-access.module';
import { ContentListManagementConfig } from './config/content-list-management.config';

describe('SharedContentListManagementDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentListManagementDataAccessModule.forRoot({} as ContentListManagementConfig)],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentListManagementDataAccessModule).toBeDefined();
  });
});
