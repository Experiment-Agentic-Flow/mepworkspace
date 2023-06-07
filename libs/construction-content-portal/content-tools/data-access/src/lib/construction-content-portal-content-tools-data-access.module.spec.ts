import { async, TestBed } from '@angular/core/testing';
import { ConstructionContentPortalContentToolsDataAccessModule } from './construction-content-portal-content-tools-data-access.module';

describe('ConstructionContentPortalContentToolsDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ConstructionContentPortalContentToolsDataAccessModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(ConstructionContentPortalContentToolsDataAccessModule).toBeDefined();
  });
});
