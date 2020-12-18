import { async, ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Component } from '@angular/core';

import { AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Site, SitesFacade } from '@hcworkspace/shared/sites/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import * as dialog from 'devextreme/ui/dialog';
import { SiteDetailsComponent } from './site-details.component';
import { of } from 'rxjs';
import { Directive, Input } from '@angular/core';

describe('SiteDetailsComponent', () => {
  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
    @Input() mepBusyPosition;
  }
  const sitesFacadeStub: SitesFacade = <any>{
    loadSites() { },
    get loadedSitesStatus$() {
      return of();
    },
    get sites$() {
      return of([]);
    },
    saveSite(site) { }
  };
  let component: SiteDetailsComponent;
  let fixture: ComponentFixture<SiteDetailsComponent>;

  const customPopupTrueDialogResultSub = <any>{
    show() {
      return Promise.resolve(true);
    }
  };

  const customPopupFalseDialogResultSub = <any>{
    show() {
      return Promise.resolve(false);
    }
  };

  @Component({ selector: 'mep-country-select', template: '' })
  class CountrySelectStubComponent {}

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, ReactiveFormsModule, RouterTestingModule],
      declarations: [SiteDetailsComponent, BusyStubDirective, CountrySelectStubComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: SitesFacade, useFactory: () => sitesFacadeStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SiteDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component cretion', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should have safeForDeactivate as true', () => {
      expect(component.safeForDeactivate).toEqual(true);
    });
  });


  describe('validators', () => {
    using
      .cases(
        [undefined, { whitespace: true }],
        [null, { whitespace: true }],
        ['', { whitespace: true }],
        ['  ', { whitespace: true }],
        ['Alex ', null],
        ['Alex', null],
        ['Dr. Alex', null]
      )
      .it('should validate whether form control has whitespaces', (input, expectedResult) => {
        fixture = TestBed.createComponent(SiteDetailsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const control: AbstractControl = component.siteForm.get('siteDetails.name');
        control.setValue(input);
        fixture.detectChanges();

        const result = component.whitespaceValidator(control);
        expect(result).toEqual(expectedResult);
      });
  });

  ['', ' ', null, undefined].forEach(name =>
    it('should appear info about name required when the create button is pressed and required fields are not filled in', fakeAsync(() => {
      fixture = TestBed.createComponent(SiteDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const site: Site = {
        id: '',
        name: name,
        addressLine1: '',
        addressLine2: '',
        city: '',
        country: '',
        stateProvince: '',
        postalCode: ''
      };
      component.siteForm.get('siteDetails.name').setValue(site.name);
      fixture.detectChanges();

      const submitButton = component.okSiteButton.nativeElement;
      submitButton.click();
      fixture.detectChanges();

      const inputError = fixture.debugElement.query(By.css('.t-input-error-message'));
      expect(inputError.nativeElement.outerText).toContain('.sites.siteNameRequired');
    }))
  );

  ['Alex', 'Alex ', 'Dr. Alex'].forEach(name =>
    it('should be able to call to click create button which calls saveSite on submit if the required fields are filled in', () => {
      fixture = TestBed.createComponent(SiteDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const site: Site = {
        id: '',
        name: name,
        addressLine1: '',
        addressLine2: '',
        city: '',
        country: '',
        stateProvince: '',
        postalCode: ''
      };
      component.siteForm.get('siteDetails.name').setValue(site.name);
      fixture.detectChanges();

      expect(component.siteForm.valid).toEqual(true);
    })
  );

  ['', ' ', null, undefined].forEach(name =>
    it('should be able to click create button but do not submit a site when required fields are not filled in', () => {
      fixture = TestBed.createComponent(SiteDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const site: Site = {
        id: '',
        name: name,
        addressLine1: '',
        addressLine2: '',
        city: '',
        country: '',
        stateProvince: '',
        postalCode: ''
      };
      component.siteForm.get('siteDetails.name').setValue(site.name);
      fixture.detectChanges();

      expect(component.siteForm.invalid).toEqual(true);
    })
  );

  it('should navigate back to sites overview on cancel', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');

    component.onCancel();

    expect(router.navigate).toHaveBeenCalledWith(['sites']);
  });

  describe('onSubmit', () => {
    it('should call saveSite when onSubmit is pressed', fakeAsync(() => {
      const sites: Site[] = [
        {
          id: '2000',
          name: '__Test1__',
          addressLine1: '__TestAddressLine1__',
          addressLine2: '__TestAddressLine12__',
          city: '__TestCity1__',
          country: '__TestCountry1__',
          stateProvince: '__TestProvince1__',
          postalCode: '__TestPostalCode1__'
        },
        {
          id: '5000',
          name: '__Test2__',
          addressLine1: '__TestAddressLine12__',
          addressLine2: '__TestAddressLine22__',
          city: '__TestCity2__',
          country: '__TestCountry2__',
          stateProvince: '__TestProvince2__',
          postalCode: '__TestPostalCode2__'
        }
      ];
      spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
      spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of(sites));
      spyOn(sitesFacadeStub, 'saveSite');
      fixture = TestBed.createComponent(SiteDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      tick();
      component.siteForm.get('siteDetails.name').setValue(sites[0].name);
      fixture.detectChanges();
      tick();

      component.onSubmit();

      expect(sitesFacadeStub.saveSite).toHaveBeenCalledTimes(1);
    }));

    it('should not save the site if the site form is not valid', () => {
      const sites: Site[] = [];
      spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
      spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of(sites));
      spyOn(sitesFacadeStub, 'saveSite');
      fixture = TestBed.createComponent(SiteDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.onSubmit();

      expect(sitesFacadeStub.saveSite).toHaveBeenCalledTimes(0);
    });
  });

  describe('canDeactivate', () => {
    it('should return true if the component was just created', () => {
      fixture = TestBed.createComponent(SiteDetailsComponent);
      component = fixture.componentInstance;

      const canDeactivate = component.canDeactivate();

      expect(canDeactivate).toBeTruthy();
    });

    it('should return false if there are changes on the form and cancels discard changes', fakeAsync(() => {
      fixture = TestBed.createComponent(SiteDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const siteFormValue: Site =
      {
        id: '',
        name: '__Test__',
        addressLine1: '',
        addressLine2: '',
        city: '',
        country: '',
        postalCode: '',
        stateProvince: ''
      };
      component.siteForm.get('siteDetails.name').setValue(siteFormValue.name);
      fixture.detectChanges();
      spyOn(dialog, 'custom').and.callFake(() => customPopupFalseDialogResultSub);

      const result = component.canDeactivate() as Promise<boolean>;
      tick();

      expect(component.siteForm.get('siteDetails.name').value).toEqual(siteFormValue.name);
      result.then(value => expect(value).toBeFalsy());
    }));

    it('should return a promise of bool which contains true if there are changes on the form and discard changes is accepted', fakeAsync(() => {
      fixture = TestBed.createComponent(SiteDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.siteForm.patchValue({
        name: '__Test__'
      });
      fixture.detectChanges();
      spyOn(dialog, 'custom').and.callFake(() => customPopupTrueDialogResultSub);

      const result = component.canDeactivate() as Promise<boolean>;
      tick();

      result.then(value => expect(value).toBeTruthy());
    }));
  });

  it('should set safeForDeactivate to false when the form value is change', () => {
    fixture = TestBed.createComponent(SiteDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.siteForm.patchValue({
      name: '__Test__'
    });
    fixture.detectChanges();

    expect(component.safeForDeactivate).toBeFalsy();
  });

  it('should change the country value in the form when country selection changed', () => {
    const expectedValue = "DE";
    const testValue = "DE";

    fixture = TestBed.createComponent(SiteDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.onSelectedCountryChanged(testValue);
    fixture.detectChanges();

    expect(component.siteForm.get('address.country').value).toEqual(expectedValue);
  })
});
