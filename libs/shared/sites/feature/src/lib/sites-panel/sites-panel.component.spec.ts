import { Component, Input } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Site } from '@hcworkspace/data-models/contract-management-models';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';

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

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SitesPanelComponent, SliderPanelStub],
      imports: [TranslocoTestingModule, ReactiveFormsModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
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

  it('onOpenPanel should call the reset function', () => {
    spyOn(component, 'reset');

    component.onOpenPanel();

    expect(component.reset).toHaveBeenCalledTimes(1);
  });

  it('reset should clear the form', () => {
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
});
