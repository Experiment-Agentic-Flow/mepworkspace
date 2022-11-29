import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedUserInterfaceMepDialogModule } from './shared-mep-dialog.module';

describe('SharedUserInterfaceMepDialogModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepDialogModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedUserInterfaceMepDialogModule).toBeDefined();
  });
});
