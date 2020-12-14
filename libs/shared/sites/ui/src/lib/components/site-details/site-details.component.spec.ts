import { async, ComponentFixture, fakeAsync, TestBed } from '@angular/core/testing';
import { AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Site } from '@hcworkspace/shared/sites/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import { SiteDetailsComponent } from './site-details.component';

describe('SiteDetailsComponent', () => {
  let component: SiteDetailsComponent;
  let fixture: ComponentFixture<SiteDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, ReactiveFormsModule, RouterTestingModule],
      declarations: [SiteDetailsComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SiteDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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
});
