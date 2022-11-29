import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedUserInterMepAutofocusDirectiveModule } from './shared-user-interface-mep-autofocus-directive.module';

describe('SharedUserInterMepAutofocusDirectiveModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInterMepAutofocusDirectiveModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(SharedUserInterMepAutofocusDirectiveModule).toBeDefined();
  });
});
