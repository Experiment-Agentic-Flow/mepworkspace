import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedApplicationShellModelModule } from './shared-application-shell-model.module';

describe('SharedApplicationShellModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedApplicationShellModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedApplicationShellModelModule).toBeDefined();
  });
});
