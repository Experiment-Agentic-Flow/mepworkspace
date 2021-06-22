import { Component, Input } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Site } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';
import { of } from 'rxjs';
import * as dialog from 'devextreme/ui/dialog';

import { SitesPanelComponent } from './sites-panel.component';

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

  const siteEmpty: Site = {
    id: '',
    name: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    stateProvince: '',
    postalCode: '',
    country: '',
  };

  const mockSite: Site = {
    id: '123',
    name: 'test',
    addressLine1: 'testAddress1',
    addressLine2: 'testAddress2',
    city: 'testCity',
    stateProvince: 'testStateprovince',
    postalCode: 'testPostalCode',
    country: 'DE',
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
    const site = mockSite;
    site.name = '';
    component.siteForm.patchValue(site);
    fixture.detectChanges();

    const control = component.siteForm.controls['name'];
    const nameValidator = control.validator(control);

    expect(nameValidator).toEqual({ whitespace: true });
  });

  using
    .cases([null], [undefined], [''])
    .it('onOpenPanel should call the reset function when selectedSite id is not valid', (invalidId) => {
      const siteTemplateForCreate = siteEmpty;
      siteTemplateForCreate.id = invalidId;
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
      const siteTemplateForCreate = siteEmpty;
      siteTemplateForCreate.id = invalidId;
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
      const siteTemplateForCreate = siteEmpty;
      siteTemplateForCreate.id = invalidId;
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
    component.selectedSite = mockSite;

    component.onOpenPanel();
    fixture.detectChanges();

    expect(component.isEdit).toBeTruthy();
  });

  it('onOpenPanel should set the value in the form when selectedSite is filled', () => {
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

    const translocoService = TestBed.inject(TranslocoService);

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
  });

  it('onOpenPanel should set form with values and the selectedCountry to null when country is not exist on accepted list and site is valid', () => {
    component.selectedSite = {
      id: '123',
      name: 'test',
      addressLine1: 'testAddress1',
      addressLine2: 'testAddress2',
      city: 'testCity',
      stateProvince: 'testStateprovince',
      postalCode: 'testPostalCode',
      country: 'IMPOSIBLE',
    };

    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translateObject = () => <any>{ DE: 'DE' };

    component.onOpenPanel();
    fixture.detectChanges();

    expect(component.siteForm.get('id').value).toEqual('123');
    expect(component.siteForm.get('name').value).toEqual('test');
    expect(component.siteForm.get('addressLine1').value).toEqual('testAddress1');
    expect(component.siteForm.get('addressLine2').value).toEqual('testAddress2');
    expect(component.siteForm.get('city').value).toEqual('testCity');
    expect(component.siteForm.get('stateProvince').value).toEqual('testStateprovince');
    expect(component.siteForm.get('postalCode').value).toEqual('testPostalCode');
    expect(component.siteForm.get('country').value).toEqual('IMPOSIBLE');
    expect(component.selectedCountry).toBeNull();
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
    translocoService.translateObject = () => <any>{ DE: 'DE' };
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
        component.selectedSite = mockSite;
        component.selectedSite.country = invalidCountry;

        const translocoService = TestBed.inject(TranslocoService);
        translocoService.translateObject = () => <any>{ DE: 'DE' };
        const translationSpy = spyOn(translocoService, 'translate').and.returnValue('Germany');

        component.onOpenPanel();
        fixture.detectChanges();

        expect(translationSpy).toHaveBeenCalledTimes(0);
        expect(component.selectedCountry).toBeNull();
      }
    );

  it('onSelectedCountryChanged should set the selectedCountry with all detail when country code exist on accepted list', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translateObject = () => <any>{ DE: 'DE' };
    const translationSpy = spyOn(translocoService, 'translate').and.returnValue('Germany');

    const expectedCountry = { code: 'DE', name: 'Germany' };

    component.onSelectedCountryChanged('DE');
    fixture.detectChanges();

    expect(component.selectedCountry).toEqual(expectedCountry);
  });

  it('onSelectedCountryChanged should set the selectedCountry to null when country is not exist on accepted list', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translateObject = () => <any>{ DE: 'DE' };

    component.onSelectedCountryChanged('IMPOSIBLE');
    fixture.detectChanges();

    expect(component.selectedCountry).toBeNull();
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

  it('onClosePanel should emit an event which indicates closing of the side panel', () => {
    spyOn(component.closeSitesPanel, 'emit');

    component.onClosePanel();

    expect(component.closeSitesPanel.emit).toHaveBeenCalledWith('close');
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
    const expectedsite: Site = {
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

    expect(component.saveSite.emit).toHaveBeenCalledWith(expectedsite);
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
    const expectedsite: Site = {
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

    expect(component.saveSite.emit).toHaveBeenCalledWith(expectedsite);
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
    const expectedsite: Site = {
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

    expect(component.saveSite.emit).toHaveBeenCalledWith(expectedsite);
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
    const mockSelectedSite = mockSite;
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
    const mockSelectedSite = mockSite;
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
});
