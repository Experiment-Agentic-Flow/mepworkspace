import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedUserInterfaceMepTreeModule } from './shared-user-interface-mep-tree.module';

describe('SharedUserInterfaceMepTreeModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepTreeModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(SharedUserInterfaceMepTreeModule).toBeDefined();
  });
});
