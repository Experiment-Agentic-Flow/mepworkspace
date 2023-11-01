import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedUserInterfaceMepSpinnerModule } from './shared-user-interface-mep-spinner.module';

describe('SharedUserInterfaceMepSpinnerModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepSpinnerModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(SharedUserInterfaceMepSpinnerModule).toBeDefined();
  });
});
