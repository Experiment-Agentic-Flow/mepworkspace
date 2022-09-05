import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedContactsModelModule } from './shared-contacts-model.module';

describe('SharedContactsModelModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedContactsModelModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedContactsModelModule).toBeDefined();
  });
});
