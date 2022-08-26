import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedContactsDataAccessModule } from './shared-contacts-data-access.module';

describe('SharedContactsDataAccessModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedContactsDataAccessModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedContactsDataAccessModule).toBeDefined();
  });
});
