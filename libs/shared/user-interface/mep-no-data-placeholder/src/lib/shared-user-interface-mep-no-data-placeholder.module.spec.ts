import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedUserInterfaceMepNoDataPlaceholderModule } from './shared-user-interface-mep-no-data-placeholder.module';

describe('SharedUserInterfaceMepCardModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepNoDataPlaceholderModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(SharedUserInterfaceMepNoDataPlaceholderModule).toBeDefined();
  });
});
