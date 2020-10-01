import { async, TestBed } from '@angular/core/testing';
import { SharedContentProvidersBuildingDataDataAccessModule } from './shared-content-providers-building-data-data-access.module';

describe('SharedContentProvidersBuildingDataDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProvidersBuildingDataDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProvidersBuildingDataDataAccessModule).toBeDefined();
  });
});
