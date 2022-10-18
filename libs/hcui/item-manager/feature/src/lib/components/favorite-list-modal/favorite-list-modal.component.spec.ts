import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';

import { FavoriteListModalComponent } from './favorite-list-modal.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { Directive, Input } from '@angular/core';

describe('FavoriteListModalComponent', () => {
  let component: FavoriteListModalComponent;
  let fixture: ComponentFixture<FavoriteListModalComponent>;

  @Directive({ selector: '[mepUniqueItemName]' })
  class UniqueItemNameStubDirective {
    @Input('mepUniqueItemName') originalName;
    @Input('sourceListToCompare') sourceList$;

    validate() {
      return true;
    }
  }

  let modalParameters;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormsModule, NgSelectModule],
      declarations: [FavoriteListModalComponent, UniqueItemNameStubDirective],
    }).compileComponents();
  });

  beforeEach(() => {
    modalParameters = {
      action: 'create',
      type: '',
      title: '',
      name: {
        label: '',
        placeholder: '',
        value: '',
      },
      industry: {
        label: '',
        value: '',
        industries: [],
      },
      cancel: '',
      submit: '',
      submitButtonIsEnabled: () => true,
      primaryCallback: () => {},
      secondaryCallback: () => {},
      sender: {},
      list$: [],
      duplicateNameErrorMessage: '',
      language: {},
    };

    fixture = TestBed.createComponent(FavoriteListModalComponent);
    component = fixture.componentInstance;
    component.formData = modalParameters;
    component.itemName = {} as any;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit()', () => {
    it('should show the language selector if language value is truthy', () => {
      expect(component).toBeTruthy();
    });
  });

  describe('Create button', () => {
    it('should call onSubmit when modal submit is clicked', fakeAsync(() => {
      const onSubmitSpy = spyOn(component, 'onSubmit');

      component.formData.name = {
        value: 'test1',
      };

      component.formIsInvalid = () => false;

      const buttonElement = fixture.debugElement.query(By.css('#modalSubmit'));
      buttonElement.nativeElement.click();

      flush();
      expect(onSubmitSpy).toHaveBeenCalled();
    }));

    it('should set to disabled when the name value is empty', () => {
      component.formData.submitButtonIsEnabled = () => false;
      const buttonElement = fixture.debugElement.query(By.css('#modalSubmit'));

      fixture.detectChanges();

      expect(buttonElement.nativeNode.disabled).toBe(true);
    });

    it('should not set to disabled when the name value is not empty', () => {
      component.formData.submitButtonIsEnabled = () => true;
      const buttonElement = fixture.debugElement.query(By.css('#modalSubmit'));

      fixture.detectChanges();

      expect(buttonElement.nativeNode.disabled).toBe(false);
    });
  });

  describe('Cancel button', () => {
    it('should call the secondary callback method from the formData object when cancel is clicked', fakeAsync(() => {
      const secondaryCallbackSpy = spyOn(component.formData, 'secondaryCallback');

      const buttonElement = fixture.debugElement.query(By.css('#modalCancel'));
      buttonElement.triggerEventHandler('click', null);

      flush();
      expect(secondaryCallbackSpy).toHaveBeenCalled();
    }));
  });

  describe('Cancel icon', () => {
    it('should call the secondary callback method from the formData object when cancel icon is clicked', fakeAsync(() => {
      const secondaryCallbackSpy = spyOn(component.formData, 'secondaryCallback');

      const buttonElement = fixture.debugElement.query(By.css('#closePanelBtn'));
      buttonElement.triggerEventHandler('click', null);

      flush();
      expect(secondaryCallbackSpy).toHaveBeenCalled();
    }));
  });

  describe('formIsInvalid()', () => {
    it('should disable the submit button when the item name form control is falsy', () => {
      component.itemName = null;
      const buttonElement = fixture.debugElement.query(By.css('#modalSubmit'));

      fixture.detectChanges();

      expect(buttonElement.nativeNode.disabled).toBe(true);
    });

    it('should disable the submit button when the name value is invalid', () => {
      component.formData.submitButtonIsEnabled = () => true;
      component.itemName = { errors: { duplicateName: true } } as any;

      const buttonElement = fixture.debugElement.query(By.css('#modalSubmit'));

      fixture.detectChanges();

      expect(buttonElement.nativeNode.disabled).toBe(true);
    });

    it('should disable the submit button when the name value is empty', () => {
      component.formData.submitButtonIsEnabled = () => false;
      component.itemName = { errors: null } as any;

      const buttonElement = fixture.debugElement.query(By.css('#modalSubmit'));

      fixture.detectChanges();

      expect(buttonElement.nativeNode.disabled).toBe(true);
    });
  });

  describe('onSubmit()', () => {
    it('should call the primary callback method from the formData object', fakeAsync(() => {
      component.formData = {
        primaryCallback: () => {},
        submitButtonIsEnabled: () => {},
        name: {
          value: 'test1',
        },
      };
      const primaryCallbackSpy = spyOn(component.formData, 'primaryCallback');
      component.formIsInvalid = () => false;

      component.onSubmit();

      flush();
      expect(primaryCallbackSpy).toHaveBeenCalled();
    }));

    it('should not call the primary callback method from the formData object when onSubmit is called and form is invalid', fakeAsync(() => {
      component.formData = {
        primaryCallback: () => {},
        submitButtonIsEnabled: () => {},
        name: {
          value: 'test1',
        },
      };
      const primaryCallbackSpy = spyOn(component.formData, 'primaryCallback');
      component.formIsInvalid = () => true;

      component.onSubmit();

      flush();
      expect(primaryCallbackSpy).not.toHaveBeenCalled();
    }));

    it('should be called when "Enter" key is pressed', fakeAsync(() => {
      const onSubmitSpy = spyOn(component, 'onSubmit');
      component.formIsInvalid = () => false;
      const debugForm = fixture.debugElement.query(By.css('#modalForm'));
      const nativeForm = debugForm.nativeElement;

      nativeForm.dispatchEvent(new KeyboardEvent('submit', { key: 'Enter', code: '13' }));

      flush();
      expect(onSubmitSpy).toHaveBeenCalled();
    }));
  });

  describe('submitButtonIsEnabled()', () => {
    it('should not be called when the item name form control is falsy', () => {
      const submitButtonIsEnabledSpy = spyOn(component.formData, 'submitButtonIsEnabled');
      component.itemName = null;

      fixture.detectChanges();

      expect(submitButtonIsEnabledSpy).not.toHaveBeenCalled();
    });

    it('should be called when the item name form control is truthy', () => {
      const submitButtonIsEnabledSpy = spyOn(component.formData, 'submitButtonIsEnabled');
      component.itemName = 'test1' as any;

      fixture.detectChanges();

      expect(submitButtonIsEnabledSpy).toHaveBeenCalled();
    });
  });

  describe('Industry dropdown', () => {
    it('should be enabled when there is more than one industry to select', () => {
      component.industryList = ['Electrical', 'Mechanical'] as any;
      fixture.detectChanges();

      const industrySelectElement = fixture.debugElement.query(By.css('#favouriteIndustrySelect')).nativeElement as HTMLElement;

      expect(industrySelectElement.getAttribute('ng-reflect-is-disabled')).toEqual('false');
    });

    it('should be disabled when there is only one industry to select', () => {
      component.industryList = ['Electrical'] as any;
      fixture.detectChanges();

      const industrySelectElement = fixture.debugElement.query(By.css('#favouriteIndustrySelect')).nativeElement as HTMLElement;

      expect(industrySelectElement.getAttribute('ng-reflect-is-disabled')).toEqual('true');
    });
  });
});
