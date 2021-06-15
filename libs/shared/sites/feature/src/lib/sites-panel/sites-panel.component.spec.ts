import { Component, Input } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Site } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';
import { of } from 'rxjs';
import * as dialog from 'devextreme/ui/dialog';

import { SitesPanelComponent } from './sites-panel.component';
import { ConfirmationDialog } from '@hcworkspace/shared/ui';

describe('SitesPanelComponent', () => {
  let component: SitesPanelComponent;
  let fixture: ComponentFixture<SitesPanelComponent>;

  @Component({ selector: 'mep-slider-panel', template: '' })
  class SliderPanelStub {
    @Input() canTrapFocus = true;
    @Input() isOpen = false;
    @Input() isFooterHidden = false;
    @Input() isHeaderHidden = false;
    @Input() showCloseBtn = true;
    @Input() panelWidth = 320;
    @Input() panelTopPosition = 48;
    @Input() panelHeight = 'calc(100% - 48px)';
    @Input() showMepBusy = false;
    @Input() mepBusySize = '';
  }

  const mockedTranslationMap = {
    Countryity: 'Test',
    DE: 'Test',
  };

  const customPopupFalseDialogResultSub = <any>{
    show() {
      return Promise.resolve(false);
    },
  };

  const translocoServiceStub: TranslocoService = <any>{
    translate() {
      return 'Countryity';
    },
    translateObject() {
      return mockedTranslationMap;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['ro-ro'],
      defaultLang: 'ro-ro',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SitesPanelComponent, SliderPanelStub],
      imports: [TranslocoTestingModule, ReactiveFormsModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SitesPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have whitespace validator on name form control', () => {
    const site: Site = {
      id: '123',
      name: '',
      addressLine1: 'testAddress1',
      addressLine2: 'testAddress2',
      city: 'testCity',
      stateProvince: 'testStateprovince',
      postalCode: 'testPostalCode',
      country: 'testCountry',
    };
    component.siteForm.patchValue(site);
    fixture.detectChanges();

    const control = component.siteForm.controls['name'];
    const nameValidator = control.validator(control);

    expect(nameValidator).toEqual({ whitespace: true });
  });

  using
    .cases([null], [undefined], [''])
    .it('onOpenPanel should call the reset function when selectedSite id is not valid', (invalidId) => {
      const siteTemplateForCreate: Site = {
        id: invalidId,
        name: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };
      component.selectedSite = siteTemplateForCreate;
      spyOn(component, 'reset');

      component.onOpenPanel();
      fixture.detectChanges();

      expect(component.reset).toHaveBeenCalledTimes(1);
    });

  it('onOpenPanel should call the reset function when selectedSite is null', () => {
    component.selectedSite = null;
    spyOn(component, 'reset');

    component.onOpenPanel();
    fixture.detectChanges();

    expect(component.reset).toHaveBeenCalledTimes(1);
  });

  using
    .cases([null], [undefined], [''])
    .it('onOpenPanel should set isEdit to false when selectedSite id is not valid', (invalidId) => {
      const siteTemplateForCreate: Site = {
        id: invalidId,
        name: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };
      component.selectedSite = siteTemplateForCreate;

      component.onOpenPanel();
      fixture.detectChanges();

      expect(component.isEdit).toBeFalsy();
    });

  it('onOpenPanel should set isEdit to false when selectedSite is null', () => {
    component.selectedSite = null;

    component.onOpenPanel();
    fixture.detectChanges();

    expect(component.isEdit).toBeFalsy();
  });

  using
    .cases([null], [undefined], [''])
    .it('onOpenPanel should set the selectedCountry to null when selectedSite id is not valid', (invalidId) => {
      const siteTemplateForCreate: Site = {
        id: invalidId,
        name: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };
      component.selectedSite = siteTemplateForCreate;

      component.onOpenPanel();
      fixture.detectChanges();

      expect(component.selectedCountry).toBeNull();
    });

  it('onOpenPanel should set the selectedCountry to null when selectedSite is null', () => {
    component.selectedSite = null;

    component.onOpenPanel();
    fixture.detectChanges();

    expect(component.selectedCountry).toBeNull();
  });

  it('onOpenPanel should set isEdit to true when selectedSite is filled', () => {
    const mockSelectedSite: Site = {
      id: '123',
      name: '',
      addressLine1: 'testAddress1',
      addressLine2: 'testAddress2',
      city: 'testCity',
      stateProvince: 'testStateprovince',
      postalCode: 'testPostalCode',
      country: 'DE',
    };
    component.selectedSite = mockSelectedSite;

    component.onOpenPanel();
    fixture.detectChanges();

    expect(component.isEdit).toBeTruthy();
  });

  it('onOpenPanel should set the value in the form when selectedSite is filled', () => {
    const mockSelectedSite: Site = {
      id: '123',
      name: 'test',
      addressLine1: 'testAddress1',
      addressLine2: 'testAddress2',
      city: 'testCity',
      stateProvince: 'testStateprovince',
      postalCode: 'testPostalCode',
      country: 'DE',
    };
    component.selectedSite = mockSelectedSite;

    const translocoService = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate').and.returnValue('');

    component.onOpenPanel();
    fixture.detectChanges();

    expect(component.siteForm.get('id').value).toEqual('123');
    expect(component.siteForm.get('name').value).toEqual('test');
    expect(component.siteForm.get('addressLine1').value).toEqual('testAddress1');
    expect(component.siteForm.get('addressLine2').value).toEqual('testAddress2');
    expect(component.siteForm.get('city').value).toEqual('testCity');
    expect(component.siteForm.get('stateProvince').value).toEqual('testStateprovince');
    expect(component.siteForm.get('postalCode').value).toEqual('testPostalCode');
    expect(component.siteForm.get('country').value).toEqual('DE');
    expect(translationSpy).toHaveBeenCalledTimes(1);
  });

  it('onOpenPanel should set the selectedCountry when selectedSite is filled and country value is valid', () => {
    component.selectedSite = {
      id: '123',
      name: '',
      addressLine1: 'testAddress1',
      addressLine2: 'testAddress2',
      city: 'testCity',
      stateProvince: 'testStateprovince',
      postalCode: 'testPostalCode',
      country: 'DE',
    };
    const expectedCountry = { code: 'DE', name: 'Germany' };

    const translocoService = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate').and.returnValue('Germany');

    component.onOpenPanel();
    fixture.detectChanges();

    expect(translationSpy).toHaveBeenCalledTimes(1);
    expect(component.selectedCountry).toEqual(expectedCountry);
  });

  using
    .cases(['France'], [''], [undefined], [null])
    .it(
      'onOpenPanel should set the selectedCountry to null when selectedSite is valid and country value is invalid',
      (invalidCountry) => {
        component.selectedSite = {
          id: '123',
          name: '',
          addressLine1: 'testAddress1',
          addressLine2: 'testAddress2',
          city: 'testCity',
          stateProvince: 'testStateprovince',
          postalCode: 'testPostalCode',
          country: invalidCountry,
        };

        const translocoService = TestBed.inject(TranslocoService);
        const translationSpy = spyOn(translocoService, 'translate').and.returnValue('Germany');

        component.onOpenPanel();
        fixture.detectChanges();

        expect(translationSpy).toHaveBeenCalledTimes(0);
        expect(component.selectedCountry).toBeNull();
      }
    );

  it('onOpenPanel should call dialogResult once', () => {
    component.selectedSite = {
      id: '123',
      name: '',
      addressLine1: 'testAddress1',
      addressLine2: 'testAddress2',
      city: 'testCity',
      stateProvince: 'testStateprovince',
      postalCode: 'testPostalCode',
      country: 'DE',
    };
    const translocoService = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate').and.returnValue('Germany');
    spyOn(component, 'dialogResult');

    component.onOpenPanel();
    fixture.detectChanges();

    expect(component.dialogResult).toHaveBeenCalledTimes(1);
  });

  it('reset should clear the form when current form is valid', () => {
    component.reset();

    expect(component.siteForm.get('id').value).toBeNull();
    expect(component.siteForm.get('name').value).toBeNull();
    expect(component.siteForm.get('addressLine1').value).toBeNull();
    expect(component.siteForm.get('addressLine2').value).toBeNull();
    expect(component.siteForm.get('city').value).toBeNull();
    expect(component.siteForm.get('stateProvince').value).toBeNull();
    expect(component.siteForm.get('postalCode').value).toBeNull();
    expect(component.siteForm.get('country').value).toBeNull();
  });

  using.cases([undefined], [null]).it('reset should not clear the form when current form is invalid', (invalidForm) => {
    const resetFormSpy = spyOn(component.siteForm, 'reset');
    component.siteForm = invalidForm;

    component.reset();

    expect(resetFormSpy).toHaveBeenCalledTimes(0);
  });

  it('reset should set isOnSubmit to false and selectedCountry to null', () => {
    component.reset();

    expect(component.isOnSubmit).toBeFalsy();
    expect(component.selectedCountry).toBeNull();
  });

  it('reset should call updateChangedObject with false', () => {
    spyOn(component, 'updateChangedObject');

    component.reset();

    expect(component.updateChangedObject).toHaveBeenCalledTimes(1);
    expect(component.updateChangedObject).toHaveBeenCalledWith(false);
  });

  it('onClosePanel should emit an event which indicates closing of the side panel', () => {
    spyOn(component.closeSitesPanel, 'emit');

    component.onClosePanel();

    expect(component.closeSitesPanel.emit).toHaveBeenCalledWith('close');
  });

  it('onClosePanel should reset the form', () => {
    component.onClosePanel();

    expect(component.siteForm.get('id').value).toBeNull();
    expect(component.siteForm.get('name').value).toBeNull();
    expect(component.siteForm.get('addressLine1').value).toBeNull();
    expect(component.siteForm.get('addressLine2').value).toBeNull();
    expect(component.siteForm.get('city').value).toBeNull();
    expect(component.siteForm.get('stateProvince').value).toBeNull();
    expect(component.siteForm.get('postalCode').value).toBeNull();
    expect(component.siteForm.get('country').value).toBeNull();
  });

  it('onSubmit should set isOnSubmit to true', () => {
    component.isOnSubmit = false;

    component.onSubmit();

    expect(component.isOnSubmit).toBeTruthy();
  });

  it('onSubmit should not save site when form is invalid', () => {
    spyOn(component.saveSite, 'emit');
    spyOnProperty(component.siteForm, 'invalid').and.returnValue(true);

    component.onSubmit();

    expect(component.saveSite.emit).not.toHaveBeenCalled();
    expect(component.isOnSubmit).toBeTruthy();
  });

  it('onSubmit should save site when form is valid', () => {
    const testSite: Site = {
      id: '',
      name: 'testName',
      addressLine1: 'testAddress1',
      addressLine2: 'testAddress2',
      city: 'testCity',
      stateProvince: 'testStateprovince',
      postalCode: 'testPostalCode',
      country: 'testCountry',
    };
    const expectedSite: Site = {
      id: '',
      name: 'testName',
      addressLine1: 'testAddress1',
      addressLine2: 'testAddress2',
      city: 'testCity',
      stateProvince: 'testStateprovince',
      postalCode: 'testPostalCode',
      country: 'testCountry',
    };
    component.siteForm.patchValue(testSite);
    spyOn(component.saveSite, 'emit');
    spyOnProperty(component.siteForm, 'invalid').and.returnValue(false);
    fixture.detectChanges();

    component.onSubmit();

    expect(component.saveSite.emit).toHaveBeenCalledWith(expectedSite);
    expect(component.isOnSubmit).toBeTruthy();
  });

  it('onSubmit should set empty on fields that are not complete', () => {
    spyOnProperty(component.siteForm, 'invalid').and.returnValue(false);
    spyOn(component.saveSite, 'emit');
    const testSite: Site = {
      id: '',
      name: 'test',
      addressLine1: 'rest',
      addressLine2: '',
      city: '',
      stateProvince: 'green',
      postalCode: '',
      country: '',
    };
    const expectedSite: Site = {
      id: '',
      name: 'test',
      addressLine1: 'rest',
      addressLine2: '',
      city: '',
      stateProvince: 'green',
      postalCode: '',
      country: '',
    };
    component.siteForm.patchValue(testSite);
    fixture.detectChanges();

    component.onSubmit();

    expect(component.saveSite.emit).toHaveBeenCalledWith(expectedSite);
  });

  it('onSubmit should remove whitespaces from form fields', () => {
    spyOnProperty(component.siteForm, 'invalid').and.returnValue(false);
    spyOn(component.saveSite, 'emit');
    const testSite: Site = {
      id: '',
      name: 'test   ',
      addressLine1: '    rest',
      addressLine2: '',
      city: '',
      stateProvince: '    green',
      postalCode: '',
      country: 'call    ',
    };
    const expectedSite: Site = {
      id: '',
      name: 'test',
      addressLine1: 'rest',
      addressLine2: '',
      city: '',
      stateProvince: 'green',
      postalCode: '',
      country: 'call',
    };
    component.siteForm.patchValue(testSite);
    fixture.detectChanges();

    component.onSubmit();

    expect(component.saveSite.emit).toHaveBeenCalledWith(expectedSite);
  });

  it('onSubmit should call getSiteFromForm', () => {
    const testSite: Site = {
      id: '',
      name: 'test   ',
      addressLine1: '    rest',
      addressLine2: '',
      city: '',
      stateProvince: '    green',
      postalCode: '',
      country: 'call    ',
    };
    component.siteForm.patchValue(testSite);
    spyOn(component, 'getSiteFromForm');
    fixture.detectChanges();

    component.onSubmit();

    expect(component.getSiteFromForm).toHaveBeenCalledTimes(1);
  });

  using
    .cases([''], [' '], [null], [undefined])
    .it(
      'should show warning when site name is empty, empty with space, null or undefined and isOnSubmit is true',
      (name) => {
        component.siteForm.get('name').setValue(name);
        component.isOnSubmit = true;

        expect(component.siteName.errors).toBeDefined();
        expect(component.showWarningForInvalidSiteName).toBeTruthy();
      }
    );

  using
    .cases([''], [' '], [null], [undefined])
    .it(
      'should not show warning when site name is empty, empty with space, null or undefined and isOnSubmit is false',
      (name) => {
        component.siteForm.get('name').setValue(name);

        expect(component.siteName.errors).toBeDefined();
        expect(component.showWarningForInvalidSiteName).toBeFalsy();
      }
    );

  it('should not show warning when site name is valid and isOnSubmit is true', () => {
    component.siteForm.get('name').setValue('test');
    component.isOnSubmit = true;

    expect(component.siteName.errors).toBeDefined();
    expect(component.showWarningForInvalidSiteName).toBeFalsy();
  });

  using
    .cases([''], [' '], [null], [undefined])
    .it('getFormValue should return empty string when the value in the form is invalid', (name) => {
      component.initForm();
      const site = {
        id: '',
        name: name,
      };
      component.siteForm.patchValue(site);

      const result = component.getFormValue('name');

      expect(result).toEqual('');
    });

  it('getFormValue should return the value in the form when there is a value filled', () => {
    component.initForm();
    const site = {
      id: '',
      name: 'test',
    };
    component.siteForm.patchValue(site);

    const result = component.getFormValue('name');

    expect(result).toEqual('test');
  });

  it('getFormValue should trim the value from the form when there is a value filled', () => {
    component.initForm();
    const site = {
      id: '',
      name: 'test         ',
    };
    component.siteForm.patchValue(site);

    const result = component.getFormValue('name');

    expect(result).toEqual('test');
  });

  it('onDelete should not emit delete action when there is a promise of false returned by the confirmation dialog', fakeAsync(() => {
    const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
      show() {
        return Promise.resolve(false);
      },
    });
    const mockSelectedSite: Site = {
      id: '123',
      name: 'test',
      addressLine1: 'testAddress1',
      addressLine2: 'testAddress2',
      city: 'testCity',
      stateProvince: 'testStateprovince',
      postalCode: 'testPostalCode',
      country: 'DE',
    };
    spyOn(component.deleteSite, 'emit');
    component.selectedSite = mockSelectedSite;
    fixture.detectChanges();

    component.onDelete();
    tick(1000);

    expect(confirmSpy).toHaveBeenCalled();
    expect(component.deleteSite.emit).toHaveBeenCalledTimes(0);
  }));

  it('onDelete should emit delete action when there is a promise of true returned by the custom dialog', fakeAsync(() => {
    const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
      show() {
        return Promise.resolve(true);
      },
    });
    const mockSelectedSite: Site = {
      id: '123',
      name: 'test',
      addressLine1: 'testAddress1',
      addressLine2: 'testAddress2',
      city: 'testCity',
      stateProvince: 'testStateprovince',
      postalCode: 'testPostalCode',
      country: 'DE',
    };
    spyOn(component.deleteSite, 'emit');
    component.selectedSite = mockSelectedSite;
    fixture.detectChanges();

    component.onDelete();
    tick(1000);

    expect(confirmSpy).toHaveBeenCalled();
    expect(component.deleteSite.emit).toHaveBeenCalledWith(mockSelectedSite.id);
  }));

  it('set() selectedSite should call onOpenPanel when isPanelOpen is true', () => {
    component.isPanelOpen = true;
    const onOpenPanelSpy = spyOn(component, 'onOpenPanel');

    component.selectedSite = null;
    fixture.detectChanges();

    expect(onOpenPanelSpy).toHaveBeenCalledTimes(1);
  });

  it('set() selectedSite should not call onOpenPanel when isPanelOpen is false', () => {
    component.isPanelOpen = false;
    const onOpenPanelSpy = spyOn(component, 'onOpenPanel');

    component.selectedSite = null;
    fixture.detectChanges();

    expect(onOpenPanelSpy).toHaveBeenCalledTimes(0);
  });

  it('quitDialog should call quitEditConfirmation when isEdit is true', () => {
    component.isEdit = true;
    const confirmationService = TestBed.inject(ConfirmationDialog);
    const editConfirmationSpy = spyOn(confirmationService, 'quitEditConfirmation');
    const createConfirmationSpy = spyOn(confirmationService, 'quitCreateConfirmation');
    fixture.detectChanges();

    component.quitDialog();

    expect(editConfirmationSpy).toHaveBeenCalledTimes(1);
    expect(createConfirmationSpy).toHaveBeenCalledTimes(0);
  });

  it('quitDialog should call quitCreateConfirmation when isEdit is false', () => {
    component.isEdit = false;

    const confirmationService = TestBed.inject(ConfirmationDialog);
    const editConfirmationSpy = spyOn(confirmationService, 'quitEditConfirmation');
    const createConfirmationSpy = spyOn(confirmationService, 'quitCreateConfirmation');
    fixture.detectChanges();

    component.quitDialog();

    expect(editConfirmationSpy).toHaveBeenCalledTimes(0);
    expect(createConfirmationSpy).toHaveBeenCalledTimes(1);
  });

  using
    .cases([true, true], [true, false], [false, false], [false, true])
    .it('updateChangedObject should emit a siteChanged action', (isEditStatus, isChangedFormStatus) => {
      component.isEdit = isEditStatus;
      const expectedChangeObject = {
        isChangedForm: isChangedFormStatus,
        isEdit: isEditStatus,
      };
      const siteChangedSpy = spyOn(component.siteChanged, 'emit');
      fixture.detectChanges();

      component.updateChangedObject(isChangedFormStatus);

      expect(siteChangedSpy).toHaveBeenCalledTimes(1);
      expect(siteChangedSpy).toHaveBeenCalledWith(expectedChangeObject);
    });

  it('onChange should call updateChangedObject with true', () => {
    spyOn(component, 'updateChangedObject');
    const testEvent = 'test';

    component.onChange(testEvent);

    expect(component.updateChangedObject).toHaveBeenCalledTimes(1);
    expect(component.updateChangedObject).toHaveBeenCalledWith(true);
  });

  it('getSiteFromForm should return the data from the form', () => {
    const testSite: Site = {
      id: '',
      name: 'testName',
      addressLine1: 'testAddress1',
      addressLine2: 'testAddress2',
      city: 'testCity',
      stateProvince: 'testStateprovince',
      postalCode: 'testPostalCode',
      country: 'testCountry',
    };
    const expectedSite: Site = {
      id: '',
      name: 'testName',
      addressLine1: 'testAddress1',
      addressLine2: 'testAddress2',
      city: 'testCity',
      stateProvince: 'testStateprovince',
      postalCode: 'testPostalCode',
      country: 'testCountry',
    };
    component.siteForm.patchValue(testSite);
    fixture.detectChanges();

    const result = component.getSiteFromForm();

    expect(result).toEqual(expectedSite);
  });

  it('resetAndPatch should call reset', () => {
    const mockSelectedSite: Site = {
      id: '123',
      name: 'test',
      addressLine1: 'testAddress1',
      addressLine2: 'testAddress2',
      city: 'testCity',
      stateProvince: 'testStateprovince',
      postalCode: 'testPostalCode',
      country: '',
    };
    component.selectedSite = mockSelectedSite;
    spyOn(component, 'reset');

    component.resetAndPatch();

    expect(component.reset).toHaveBeenCalledTimes(1);
  });

  it('resetAndPatch should set the value in the form', () => {
    const mockSelectedSite: Site = {
      id: '123',
      name: 'test',
      addressLine1: 'testAddress1',
      addressLine2: 'testAddress2',
      city: 'testCity',
      stateProvince: 'testStateprovince',
      postalCode: 'testPostalCode',
      country: '',
    };
    component.selectedSite = mockSelectedSite;
    fixture.detectChanges();

    component.resetAndPatch();

    expect(component.siteForm.get('id').value).toEqual('123');
    expect(component.siteForm.get('name').value).toEqual('test');
    expect(component.siteForm.get('addressLine1').value).toEqual('testAddress1');
    expect(component.siteForm.get('addressLine2').value).toEqual('testAddress2');
    expect(component.siteForm.get('city').value).toEqual('testCity');
    expect(component.siteForm.get('stateProvince').value).toEqual('testStateprovince');
    expect(component.siteForm.get('postalCode').value).toEqual('testPostalCode');
    expect(component.siteForm.get('country').value).toEqual('');
  });

  it('resetAndPatch should set the selectedCountry when selectedSite is filled and country value is valid', () => {
    component.selectedSite = {
      id: '123',
      name: 'test',
      addressLine1: 'testAddress1',
      addressLine2: 'testAddress2',
      city: 'testCity',
      stateProvince: 'testStateprovince',
      postalCode: 'testPostalCode',
      country: 'DE',
    };
    const expectedCountry = { code: 'DE', name: 'Germany' };
    const translocoService = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate').and.returnValue('Germany');
    fixture.detectChanges();

    component.resetAndPatch();

    expect(translationSpy).toHaveBeenCalledTimes(1);
    expect(component.selectedCountry).toEqual(expectedCountry);
  });

  using
    .cases(['France'], [''], [undefined], [null])
    .it(
      'resetAndPatch should set the selectedCountry to null when selectedSite is valid and country value is invalid',
      (invalidCountry) => {
        component.selectedSite = {
          id: '123',
          name: '',
          addressLine1: 'testAddress1',
          addressLine2: 'testAddress2',
          city: 'testCity',
          stateProvince: 'testStateprovince',
          postalCode: 'testPostalCode',
          country: invalidCountry,
        };
        const translocoService = TestBed.inject(TranslocoService);
        const translationSpy = spyOn(translocoService, 'translate').and.returnValue('Germany');
        fixture.detectChanges();

        component.resetAndPatch();

        expect(translationSpy).toHaveBeenCalledTimes(0);
        expect(component.selectedCountry).toBeNull();
      }
    );

  it('get() isSiteFormChanged should return true when siteForm is dirty and touched', () => {
    component.siteForm.markAsDirty();
    component.siteForm.markAsTouched();

    const result = component.isSiteFormChanged;

    expect(result).toBeTruthy();
  });

  it('get() isSiteFormChanged should return false when siteForm is dirty and not touched', () => {
    component.siteForm.markAsDirty();

    const result = component.isSiteFormChanged;

    expect(result).toBeFalsy();
  });

  it('get() isSiteFormChanged should return false when siteForm is not dirty and not touched', () => {
    const result = component.isSiteFormChanged;

    expect(result).toBeFalsy();
  });

  it('get() isSiteFormChanged should return false when siteForm is touched and not dirty', () => {
    component.siteForm.markAsTouched();

    const result = component.isSiteFormChanged;

    expect(result).toBeFalsy();
  });

  using.cases([true], [false]).it(
    'dialogResult should set isEdit when siteForm is changed and dialog result is true',
    fakeAsync((isEditStatus) => {
      component.siteForm.markAsDirty();
      component.siteForm.markAsTouched();
      fixture.detectChanges();
      const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
        show() {
          return Promise.resolve(true);
        },
      });

      component.dialogResult(() => {}, isEditStatus);
      tick(1000);

      expect(confirmSpy).toHaveBeenCalled();
      expect(component.isEdit).toEqual(isEditStatus);
    })
  );

  it('dialogResult should call updateChangedObject with false when siteForm is changed and dialog result is true', fakeAsync(() => {
    component.siteForm.markAsDirty();
    component.siteForm.markAsTouched();
    spyOn(component, 'updateChangedObject');
    fixture.detectChanges();
    const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
      show() {
        return Promise.resolve(true);
      },
    });

    component.dialogResult(() => {}, true);
    tick(1000);

    expect(confirmSpy).toHaveBeenCalled();
    expect(component.updateChangedObject).toHaveBeenCalledTimes(1);
    expect(component.updateChangedObject).toHaveBeenCalledWith(false);
  }));

  it('dialogResult should set selected site with data from the form when siteForm is changed and dialog result is false', fakeAsync(() => {
    component.siteForm.markAsDirty();
    component.siteForm.markAsTouched();
    const mockSelectedSite: Site = {
      id: '123',
      name: 'test',
      addressLine1: 'testAddress1',
      addressLine2: 'testAddress2',
      city: 'testCity',
      stateProvince: 'testStateprovince',
      postalCode: 'testPostalCode',
      country: '',
    };
    component.siteForm.patchValue(mockSelectedSite);
    fixture.detectChanges();
    const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
      show() {
        return Promise.resolve(false);
      },
    });

    component.dialogResult(() => {}, true);
    tick(1000);

    expect(confirmSpy).toHaveBeenCalled();
    expect(component.selectedSite).toEqual(mockSelectedSite);
  }));

  using.cases([true], [false]).it(
    'dialogResult should set isEdit when site form is not changed',
    fakeAsync((isEditStatus) => {
      component.dialogResult(() => {}, isEditStatus);
      tick(1000);

      expect(component.isEdit).toEqual(isEditStatus);
    })
  );
});
