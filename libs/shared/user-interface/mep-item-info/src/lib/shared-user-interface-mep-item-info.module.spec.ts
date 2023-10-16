import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedUserInterfaceMepItemInfoModule } from './shared-user-interface-mep-item-info.module';

describe('SharedUserInterfaceMepItemInfoModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepItemInfoModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(SharedUserInterfaceMepItemInfoModule).toBeDefined();
  });
});
