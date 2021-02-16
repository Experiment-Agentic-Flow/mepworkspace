import { async, ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Component } from '@angular/core';

import { AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Site, SitesFacade } from '@hcworkspace/shared/sites/data-access';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';
import { ActivatedRoute, Router } from '@angular/router';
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
    loadSites() {},
    get loadedSitesStatus$() {
      return of();
    },
    get sites$() {
      return of([]);
    },
    saveSite(site) {},
    deleteSite(site) {}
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

  const activatedRouteWithQueryParamsMock = <any>{
    snapshot: {
      queryParams: {
        id: '3'
      }
    }
  };

  const activateRouteWithNoQueryParamsMock = <any>{
    snapshot: {
      queryParams: {}
    }
  };

  @Component({ selector: 'mep-country-select', template: '' })
  class CountrySelectStubComponent {
    @Input() currentCountry;
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, ReactiveFormsModule, RouterTestingModule],
      declarations: [SiteDetailsComponent, BusyStubDirective, CountrySelectStubComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: SitesFacade, useFactory: () => sitesFacadeStub },
        { provide: ActivatedRoute, useValue: activatedRouteWithQueryParamsMock }
      ]
    }).compileComponents();
  }));

  describe('component creation', () => {
    it('should create', () => {
      spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
      spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of([]));
      fixture = TestBed.createComponent(SiteDetailsComponent);

      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component).toBeTruthy();
    });

    it('should have safeForDeactivate as true', () => {
      spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
      spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of([]));
      fixture = TestBed.createComponent(SiteDetailsComponent);

      component = fixture.componentInstance;
      fixture.detectChanges();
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
        spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
        spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of([]));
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

  ['', ' '].forEach(name =>
    it('should appear info about name required when the create button is pressed and required fields are not filled in', fakeAsync(() => {
      spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
      spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of([]));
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
      spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
      spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of([]));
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

  ['', ' '].forEach(name =>
    it('should be able to click create button but do not submit a site when required fields are not filled in', () => {
      spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
      spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of([]));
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
    spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
    spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of([]));
    fixture = TestBed.createComponent(SiteDetailsComponent);
    component = fixture.componentInstance;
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

    it('should set component as safe to be deactivated', () => {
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
      fixture = TestBed.createComponent(SiteDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.siteForm.get('siteDetails.name').setValue('__Test__');
      fixture.detectChanges();

      component.onSubmit();

      expect(component.safeForDeactivate).toBeTruthy();
    });
  });

  describe('onDelete', () => {
    it('should remain on the same page (edit page) when the cancel button from the delete pop-up is pressed', fakeAsync(() => {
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
      fixture = TestBed.createComponent(SiteDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      spyOn(dialog, 'custom').and.callFake(() => customPopupFalseDialogResultSub);

      component.deleteSite();
      tick();

      expect(router.navigate).not.toHaveBeenCalled();
    }));

    it('should have the same form values when the cancel button from the delete pop-up is pressed', fakeAsync(() => {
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
          id: '3',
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
      fixture = TestBed.createComponent(SiteDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(dialog, 'custom').and.callFake(() => customPopupFalseDialogResultSub);

      component.deleteSite();
      tick();

      const expectedSiteDetails: Site = component.siteForm.value.siteDetails;
      const expectedSiteAddress: Site = component.siteForm.value.address;
      expect(expectedSiteAddress.addressLine1).toEqual(sites[1].addressLine1);
      expect(expectedSiteAddress.addressLine2).toEqual(sites[1].addressLine2);
      expect(expectedSiteAddress.city).toEqual(sites[1].city);
      expect(expectedSiteAddress.country).toEqual(sites[1].country);
      expect(expectedSiteDetails.name).toEqual(sites[1].name);
      expect(expectedSiteAddress.postalCode).toEqual(sites[1].postalCode);
      expect(expectedSiteAddress.stateProvince).toEqual(sites[1].stateProvince);
    }));

    it('should call deleteSite on confirming delete action', fakeAsync(() => {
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
          id: '3',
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
      spyOn(sitesFacadeStub, 'deleteSite');
      fixture = TestBed.createComponent(SiteDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(dialog, 'custom').and.callFake(() => customPopupTrueDialogResultSub);

      component.deleteSite();
      tick();

      expect(sitesFacadeStub.deleteSite).toHaveBeenCalledWith(sites[1].id);
    }));

    it('should set component as safe to be deactivated on confirming delete action', fakeAsync(() => {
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
          id: '3',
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
      spyOn(sitesFacadeStub, 'deleteSite');
      fixture = TestBed.createComponent(SiteDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(dialog, 'custom').and.callFake(() => customPopupTrueDialogResultSub);

      component.deleteSite();
      tick();

      expect(component.safeForDeactivate).toBeTruthy();
    }));

    it('should return false when press Cancel button on delete action', fakeAsync(() => {
      const sites: Site[] = [
        {
          id: '2000',
          name: '__Test1__',
          addressLine1: '__TestAddressLine1__',
          addressLine2: '__TestAddressLine12__',
          city: '__TestCity1__',
          country: '__TestCountry1__',
          stateProvince: '__TestProvince1__',
          postalCode: '__TestPostalCode1__',
        },
        {
          id: '3',
          name: '__Test2__',
          addressLine1: '__TestAddressLine12__',
          addressLine2: '__TestAddressLine22__',
          city: '__TestCity2__',
          country: '__TestCountry2__',
          stateProvince: '__TestProvince2__',
          postalCode: '__TestPostalCode2__',
        },
      ];
      spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
      spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of(sites));
      spyOn(sitesFacadeStub, 'deleteSite');
      fixture = TestBed.createComponent(SiteDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const dxCustomDialogSpy = spyOn(dialog, 'custom').and.callFake(() => customPopupFalseDialogResultSub);

      component.deleteSite();
      tick();

      const cancelButtonResult = dxCustomDialogSpy.calls.first().args[0].buttons[0].onClick({});
      expect(cancelButtonResult).toBeFalsy();
    }));

    it('should return true when press OK button on delete action', fakeAsync(() => {
      const sites: Site[] = [
        {
          id: '2000',
          name: '__Test1__',
          addressLine1: '__TestAddressLine1__',
          addressLine2: '__TestAddressLine12__',
          city: '__TestCity1__',
          country: '__TestCountry1__',
          stateProvince: '__TestProvince1__',
          postalCode: '__TestPostalCode1__',
        },
        {
          id: '3',
          name: '__Test2__',
          addressLine1: '__TestAddressLine12__',
          addressLine2: '__TestAddressLine22__',
          city: '__TestCity2__',
          country: '__TestCountry2__',
          stateProvince: '__TestProvince2__',
          postalCode: '__TestPostalCode2__',
        },
      ];
      spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
      spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of(sites));
      spyOn(sitesFacadeStub, 'deleteSite');
      fixture = TestBed.createComponent(SiteDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const dxCustomDialogSpy = spyOn(dialog, 'custom').and.callFake(() => customPopupTrueDialogResultSub);

      component.deleteSite();
      tick();

      const okButtonResult = dxCustomDialogSpy.calls.first().args[0].buttons[1].onClick({});
      expect(okButtonResult).toBeTruthy();
    }));

  });

  describe('canDeactivate', () => {
    it('should return true if the component was just created', () => {
      spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
      spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of([]));
      fixture = TestBed.createComponent(SiteDetailsComponent);
      component = fixture.componentInstance;

      const canDeactivate = component.canDeactivate();

      expect(canDeactivate).toBeTruthy();
    });

    it('should return false if there are changes on the form and cancels discard changes', fakeAsync(() => {
      spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
      spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of([]));
      fixture = TestBed.createComponent(SiteDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const siteFormValue: Site = {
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
      result.then((value) => expect(value).toBeFalsy());
    }));

    it('should return false when press Cancel on discard changes', fakeAsync(() => {
      spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
      spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of([]));
      fixture = TestBed.createComponent(SiteDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.siteForm.patchValue({
        name: '__Test__',
      });
      fixture.detectChanges();
      const dxCustomDialogSpy = spyOn(dialog, 'custom').and.callFake(() => customPopupFalseDialogResultSub);

      component.canDeactivate();
      tick();

      const cancelButtonResult = dxCustomDialogSpy.calls.first().args[0].buttons[0].onClick({});

      expect(cancelButtonResult).toBeFalsy();
    }));

    it('should return a promise of bool which contains true if there are changes on the form and discard changes is accepted', fakeAsync(() => {
      spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
      spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of([]));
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

      result.then((value) => expect(value).toBeTruthy());
    }));

    it('should return true when press OK to discard changes ', fakeAsync(() => {
      spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
      spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of([]));
      fixture = TestBed.createComponent(SiteDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.siteForm.patchValue({
        name: '__Test__',
      });
      fixture.detectChanges();
      const dxCustomDialogSpy = spyOn(dialog, 'custom').and.callFake(() => customPopupTrueDialogResultSub);

      component.canDeactivate();
      tick();

      const okButtonResult = dxCustomDialogSpy.calls.first().args[0].buttons[1].onClick({});

      expect(okButtonResult).toBeTruthy();
    }));
  });

  it('should set safeForDeactivate to false when the form value is change', () => {
    spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
    spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of([]));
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
    const expectedValue = 'DE';
    const testValue = 'DE';

    spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
    spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of([]));
    fixture = TestBed.createComponent(SiteDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.onSelectedCountryChanged(testValue);
    fixture.detectChanges();

    expect(component.siteForm.get('address.country').value).toEqual(expectedValue);
  });

  it('should set an existing country entry when loaded site has a valid country code', () => {
    const countryEntry = { code: 'RO', name: 'Romania' };
    const countries = {
      RO: 'Romania',
      UK: 'United Kingdom'
    };
    const sites: Site[] = [
      {
        id: '3',
        name: 'Gmail',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: countryEntry.code,
        postalCode: 'code',
        stateProvince: 'state'
      }
    ];
    spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
    spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of(sites));
    const translation: TranslocoService = TestBed.inject(TranslocoService);
    spyOn(translation, 'translateObject')
      .withArgs('countries')
      .and.returnValue(<any>countries);
    spyOn(translation, 'translate').and.returnValue(countryEntry.name);

    fixture = TestBed.createComponent(SiteDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(translation.translateObject).toHaveBeenCalled();
    expect(translation.translate).toHaveBeenCalled();
    expect(component.country).toEqual(countryEntry);
  });

  it('should set an empty country entry when loaded site has an invalid country code', () => {
    const countryEntry = { code: '', name: '' };
    const countries = {
      RO: 'Romania',
      UK: 'United Kingdom'
    };
    const sites: Site[] = [
      {
        id: '3',
        name: 'Gmail',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: countryEntry.code,
        postalCode: 'code',
        stateProvince: 'state'
      }
    ];
    spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
    spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of(sites));
    const translation: TranslocoService = TestBed.inject(TranslocoService);
    spyOn(translation, 'translateObject')
      .withArgs('countries')
      .and.returnValue(<any>countries);

    fixture = TestBed.createComponent(SiteDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(translation.translateObject).toHaveBeenCalled();
    expect(component.country).toEqual(undefined);
  });

  it('should assign "create" translations to submitButton when on route snapshot there is no id query parameter present', () => {
    TestBed.overrideProvider(ActivatedRoute, { useValue: activateRouteWithNoQueryParamsMock });
    const sites: Site[] = [
      {
        id: '1',
        name: 'Google',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'code',
        stateProvince: 'state'
      },
      {
        id: '2',
        name: 'Yahoo',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'code',
        stateProvince: 'state'
      },
      {
        id: '3',
        name: 'Gmail',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'code',
        stateProvince: 'state'
      }
    ];
    spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
    spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of(sites));
    const translation: TranslocoService = TestBed.inject(TranslocoService);
    const buttonTextExpected = 'create';
    spyOn(translation, 'translate').and.callFake(function(translateParam, params, language) {
      if (translateParam === 'sites.create') {
        return buttonTextExpected as any;
      }
      return 'somethingElse' as any;
    });
    fixture = TestBed.createComponent(SiteDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const submitButton = component.okSiteButton.nativeElement;
    expect(submitButton.textContent).toEqual(buttonTextExpected);
  });

  it('should assign "create" translations to submitButton when on route snapshot there is an id query parameter which is not associated with any loaded site', () => {
    const activatedRouteWithInvalidQueryParamsMock = <any>{
      snapshot: {
        queryParams: {
          id: '4'
        }
      }
    };
    TestBed.overrideProvider(ActivatedRoute, { useValue: activatedRouteWithInvalidQueryParamsMock });
    const sites: Site[] = [
      {
        id: '1',
        name: 'Google',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'code',
        stateProvince: 'state'
      },
      {
        id: '2',
        name: 'Yahoo',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'code',
        stateProvince: 'state'
      },
      {
        id: '3',
        name: 'Gmail',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'code',
        stateProvince: 'state'
      }
    ];
    spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
    spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of(sites));
    const translation: TranslocoService = TestBed.inject(TranslocoService);
    const buttonTextExpected = 'create';
    spyOn(translation, 'translate').and.callFake(function(translateParam, params, language) {
      if (translateParam === 'sites.create') {
        return buttonTextExpected as any;
      }
      return 'somethingElse' as any;
    });
    fixture = TestBed.createComponent(SiteDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const submitButton = component.okSiteButton.nativeElement;
    expect(submitButton.textContent).toEqual(buttonTextExpected);
  });

  it('should assign "save" translations to submitButton when on route query parameters contains an id on snapshot which is associated with a loaded site', () => {
    const sites: Site[] = [
      {
        id: '1',
        name: 'Google',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'code',
        stateProvince: 'state'
      },
      {
        id: '2',
        name: 'Yahoo',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'code',
        stateProvince: 'state'
      },
      {
        id: '3',
        name: 'Gmail',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'code',
        stateProvince: 'state'
      }
    ];
    spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
    spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of(sites));
    const translation: TranslocoService = TestBed.inject(TranslocoService);
    const buttonTextExpected = 'save';
    spyOn(translation, 'translate').and.callFake(function(translateParam, params, language) {
      if (translateParam === 'sites.save') {
        return buttonTextExpected as any;
      }
      return 'somethingElse' as any;
    });
    fixture = TestBed.createComponent(SiteDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const submitButton = component.okSiteButton.nativeElement;
    expect(submitButton.textContent).toEqual(buttonTextExpected);
  });

  it('should assign "create new site" translations to page title when on route query parameters there is no id on snapshot', () => {
    TestBed.overrideProvider(ActivatedRoute, { useValue: activateRouteWithNoQueryParamsMock });
    const sites: Site[] = [
      {
        id: '1',
        name: 'Google',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'code',
        stateProvince: 'state'
      },
      {
        id: '2',
        name: 'Yahoo',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'code',
        stateProvince: 'state'
      },
      {
        id: '3',
        name: 'Gmail',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'code',
        stateProvince: 'state'
      }
    ];
    spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
    spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of(sites));
    const translation: TranslocoService = TestBed.inject(TranslocoService);
    const pageTitleTextExpected = 'createNewSite';
    spyOn(translation, 'translate').and.callFake(function(translateParam, params, language) {
      if (translateParam === 'sites.createNewSite') {
        return pageTitleTextExpected as any;
      }
      return 'somethingElse' as any;
    });
    fixture = TestBed.createComponent(SiteDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const pageTitle = component.sitesPageTitle.nativeElement;
    expect(pageTitle.textContent).toEqual(pageTitleTextExpected);
  });

  it('should assign "edit site" translations to page title when route query parameters contains an id on snapshot which is associated with a loaded site', () => {
    const sites: Site[] = [
      {
        id: '1',
        name: 'Google',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'code',
        stateProvince: 'state'
      },
      {
        id: '2',
        name: 'Yahoo',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'code',
        stateProvince: 'state'
      },
      {
        id: '3',
        name: 'Gmail',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'code',
        stateProvince: 'state'
      }
    ];
    spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
    spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of(sites));
    const translation: TranslocoService = TestBed.inject(TranslocoService);
    const pageTextExpected = 'editSite';
    spyOn(translation, 'translate').and.callFake(function(translateParam, params, language) {
      if (translateParam === 'sites.editSite') {
        return pageTextExpected as any;
      }
      return 'somethingElse' as any;
    });
    fixture = TestBed.createComponent(SiteDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const pageText = component.sitesPageTitle.nativeElement;
    expect(pageText.textContent).toEqual(pageTextExpected);
  });

  it('should not have a delete anchor when on route query parameters there is an id which is not associated with any loaded site', () => {
    TestBed.overrideProvider(ActivatedRoute, { useValue: activateRouteWithNoQueryParamsMock });
    const sites: Site[] = [
      {
        id: '1',
        name: 'Google',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'code',
        stateProvince: 'state'
      },
      {
        id: '2',
        name: 'Yahoo',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'code',
        stateProvince: 'state'
      },
      {
        id: '3',
        name: 'Gmail',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'code',
        stateProvince: 'state'
      }
    ];
    spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
    spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of(sites));
    fixture = TestBed.createComponent(SiteDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const deleteAnchor = fixture.debugElement.query(By.css('#deleteAnchor'));
    expect(deleteAnchor).toBeNull();
  });

  it('should have a visible delete anchor when route query parameters contains an id on snapshot which is associated with a loaded site', () => {
    const sites: Site[] = [
      {
        id: '1',
        name: 'Google',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'code',
        stateProvince: 'state'
      },
      {
        id: '2',
        name: 'Yahoo',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'code',
        stateProvince: 'state'
      },
      {
        id: '3',
        name: 'Gmail',
        addressLine1: 'address1',
        addressLine2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'code',
        stateProvince: 'state'
      }
    ];
    spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
    spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of(sites));
    fixture = TestBed.createComponent(SiteDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const deleteAnchor = fixture.debugElement.query(By.css('#deleteAnchor')).nativeElement;
    expect(deleteAnchor.hidden).toBeFalsy();
  });

  it('should fill the form with the loaded site values if the id from query params corresponds to the loaded site', () => {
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
        id: '3',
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
    fixture = TestBed.createComponent(SiteDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const expectedSiteDetails: Site = component.siteForm.value.siteDetails;
    const expectedSiteAddress: Site = component.siteForm.value.address;
    expect(expectedSiteAddress.addressLine1).toEqual(sites[1].addressLine1);
    expect(expectedSiteAddress.addressLine2).toEqual(sites[1].addressLine2);
    expect(expectedSiteAddress.city).toEqual(sites[1].city);
    expect(expectedSiteAddress.country).toEqual(sites[1].country);
    expect(expectedSiteDetails.name).toEqual(sites[1].name);
    expect(expectedSiteAddress.postalCode).toEqual(sites[1].postalCode);
    expect(expectedSiteAddress.stateProvince).toEqual(sites[1].stateProvince);
  });

  it('should fill the form with empty values when the id from query params is not associated with any loaded contacts', () => {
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
      }
    ];
    spyOnProperty(sitesFacadeStub, 'loadedSitesStatus$').and.returnValue(of(true));
    spyOnProperty(sitesFacadeStub, 'sites$').and.returnValue(of(sites));
    fixture = TestBed.createComponent(SiteDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const emptySite: Site = {
      id: '',
      name: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      country: '',
      stateProvince: '',
      postalCode: ''
    };

    const expectedSiteDetails: Site = component.siteForm.value.siteDetails;
    const expectedSiteAddress: Site = component.siteForm.value.address;
    expect(expectedSiteAddress.addressLine1).toEqual(emptySite.addressLine1);
    expect(expectedSiteAddress.addressLine2).toEqual(emptySite.addressLine2);
    expect(expectedSiteAddress.city).toEqual(emptySite.city);
    expect(expectedSiteAddress.country).toEqual(emptySite.country);
    expect(expectedSiteDetails.name).toEqual(emptySite.name);
    expect(expectedSiteAddress.postalCode).toEqual(emptySite.postalCode);
    expect(expectedSiteAddress.stateProvince).toEqual(emptySite.stateProvince);
  });
});
