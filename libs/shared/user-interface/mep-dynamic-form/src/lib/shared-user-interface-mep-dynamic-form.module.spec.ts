import { TestBed, waitForAsync } from '@angular/core/testing';
import { maxValidationMessage, minValidationMessage, SharedUserInterfaceMepDynamicFormModule } from './shared-user-interface-mep-dynamic-form.module';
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

  describe('minValidationMessage', () => {
    it('should return a must be greater validation message with the label name', () => {
      const message = minValidationMessage({}, { props: { label: 'test', min: 20 } } );
  
      expect(message).toEqual('test must be greater than or equal to 20');
    });
  });

  describe('maxValidationMessage', () => {
    it('should return a must be greater validation message with the label name', () => {
      const message = maxValidationMessage({}, { props: { label: 'test 1', max: 1000 } } );
  
      expect(message).toEqual('test 1 must be less than or equal to 1000');
    });
  });
});
