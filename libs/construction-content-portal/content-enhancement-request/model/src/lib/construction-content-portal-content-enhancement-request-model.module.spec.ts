import { TestBed, waitForAsync } from '@angular/core/testing';
import { ConstructionContentPortalRequestsModelModule } from './construction-content-portal-content-enhancement-request-model.module';

describe('ConstructionContentPortalRequestsModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [ConstructionContentPortalRequestsModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ConstructionContentPortalRequestsModelModule).toBeDefined();
  });
});
