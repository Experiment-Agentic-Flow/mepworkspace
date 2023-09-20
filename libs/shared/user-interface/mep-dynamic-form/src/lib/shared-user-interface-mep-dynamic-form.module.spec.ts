import { async, TestBed, waitForAsync } from '@angular/core/testing';
import { SharedUserInterfaceMepDynamicFormModule } from './shared-user-interface-mep-dynamic-form.module';
import { FormlyModule } from '@ngx-formly/core';

describe('SharedUserInterfaceMepDynamicFormModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepDynamicFormModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SharedUserInterfaceMepDynamicFormModule).toBeDefined();
  });

  it('should import the Formly module', () => {
    const config = TestBed.inject(FormlyModule);

    expect(config).toBeDefined();
  });
});
