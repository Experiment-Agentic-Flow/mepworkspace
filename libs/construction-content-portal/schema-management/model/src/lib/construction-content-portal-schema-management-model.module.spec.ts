import { TestBed, waitForAsync } from '@angular/core/testing';
import { ConstructionContentPortalSchemaManagementModelModule } from './construction-content-portal-schema-management-model.module';

describe('ConstructionContentPortalSchemaManagementModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [ConstructionContentPortalSchemaManagementModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ConstructionContentPortalSchemaManagementModelModule).toBeDefined();
  });
});
