import { TestBed, waitForAsync } from '@angular/core/testing';
import { ConstructionContentPortalContentToolsModelModule } from './construction-content-portal-content-tools-model.module';

describe('ConstructionContentPortalContentToolsModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [ConstructionContentPortalContentToolsModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ConstructionContentPortalContentToolsModelModule).toBeDefined();
  });
});
