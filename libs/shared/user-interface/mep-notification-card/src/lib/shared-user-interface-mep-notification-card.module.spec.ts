import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedUserInterfaceMepNotificationCardModule } from './shared-user-interface-mep-notification-card.module';

describe('SharedUserInterfaceMepNotificationCardModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepNotificationCardModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(SharedUserInterfaceMepNotificationCardModule).toBeDefined();
  });
});
