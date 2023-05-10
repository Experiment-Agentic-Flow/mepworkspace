import { TestBed, waitForAsync } from '@angular/core/testing';
import { ConstructionContentPortalContentEnhancementRequestModelModule } from './construction-content-portal-content-enhancement-request-model.module';

describe('ConstructionContentPortalContentEnhancementRequestModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [ConstructionContentPortalContentEnhancementRequestModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ConstructionContentPortalContentEnhancementRequestModelModule).toBeDefined();
  });
});
