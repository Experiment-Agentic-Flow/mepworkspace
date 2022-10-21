import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedAssembliesModelModule } from './shared-assemblies-model.module';

describe('SharedAssembliesModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedAssembliesModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedAssembliesModelModule).toBeDefined();
  });
});
