import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedProjectsDataAccessModule } from './shared-projects-data-access.module';

describe('SharedProjectsDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedProjectsDataAccessModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedProjectsDataAccessModule).toBeDefined();
  });
});
