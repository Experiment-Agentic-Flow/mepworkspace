import { TestBed } from '@angular/core/testing';
import { SharedAnnotationsDataAccessModule } from './shared-annotations-data-access.module';

describe('SharedAnnotationsDataAccessModule', () => {
  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [SharedAnnotationsDataAccessModule]
    }).compileComponents();
  });

  it('should create', () => {
    expect(SharedAnnotationsDataAccessModule).toBeDefined();
    expect(SharedAnnotationsDataAccessModule.forRoot(undefined)).toBeDefined();
  });
});
