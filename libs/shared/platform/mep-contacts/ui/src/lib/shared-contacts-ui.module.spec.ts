import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedContactsUiModule } from './shared-contacts-ui.module';

describe('SharedContactsUiModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedContactsUiModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedContactsUiModule).toBeDefined();
  });
});
