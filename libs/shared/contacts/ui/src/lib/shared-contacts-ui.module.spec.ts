import { async, TestBed } from '@angular/core/testing';
import { SharedContactsUiModule } from './shared-contacts-ui.module';

describe('SharedContactsUiModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedContactsUiModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContactsUiModule).toBeDefined();
  });
});
