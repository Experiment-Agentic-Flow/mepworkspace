import { TestBed } from '@angular/core/testing';
import { SharedProjectsDataAccessModule } from './shared-projects-data-access.module';

describe('SharedProjectsDataAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedProjectsDataAccessModule.forRoot(<any>{})],
    }).compileComponents();
  });

  describe('module creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(SharedProjectsDataAccessModule).toBeDefined();
    });
  });
});
