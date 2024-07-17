import { TestBed } from '@angular/core/testing';
import { SharedViewsDataAccessModule } from './shared-views-data-access.module';

describe('SharedViewsDaraAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedViewsDataAccessModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(SharedViewsDataAccessModule).toBeDefined();
  });
});
