import { async, TestBed } from '@angular/core/testing';
import { SharedProjectsDataAccessModule } from './shared-projects-data-access.module';

describe('SharedProjectsDataAccessModule', () => {
  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [SharedProjectsDataAccessModule.forRoot(<any>{})]
    }).compileComponents();
  });

  it('should create', () => {
    expect(SharedProjectsDataAccessModule).toBeDefined();
  });
});
