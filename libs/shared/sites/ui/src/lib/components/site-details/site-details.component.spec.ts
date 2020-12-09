import { async, ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Site } from '@hcworkspace/shared/sites/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { SiteDetailsComponent } from './site-details.component';

describe('SiteDetailsComponent', () => {
  let component: SiteDetailsComponent;
  let fixture: ComponentFixture<SiteDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports:[
        TranslocoTestingModule,
        ReactiveFormsModule
      ],
      declarations: [ SiteDetailsComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SiteDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have whitespaceValidator validator on Name form control', fakeAsync(() => {
    fixture = TestBed.createComponent(SiteDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    tick();
    const site: Site = {
      id: '1',
      name:'',
      addressLine1:'address1',
      addressLine2:'address2',
      city:'Brasov',
      stateProvinceRegion:'Ro',
      zipPostalCode:'435346',
      country:'Romania'
    };
    component.siteForm.patchValue(site);
    fixture.detectChanges();
    tick();

    const control = component.siteForm.get('siteDetails.name');
    const nameValidator = control.validator(control);
    expect(nameValidator).toEqual({ whitespace: true });
  }));

  ['', ' ', null, undefined].forEach(name =>
    ['', '__test__'].forEach(id =>
      it('the form should be invalid if the name field is not completed', () => {
        fixture = TestBed.createComponent(SiteDetailsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const site: Site = {
          id: id,
          name:name,
          addressLine1:'address1',
          addressLine2:'address2',
          city:'Brasov',
          stateProvinceRegion:'Ro',
          zipPostalCode:'435346',
          country:'Romania'
        };
        component.siteForm.patchValue(site);
        fixture.detectChanges();

        expect(component.siteForm.invalid).toEqual(true);
      })
    )
  );
});
