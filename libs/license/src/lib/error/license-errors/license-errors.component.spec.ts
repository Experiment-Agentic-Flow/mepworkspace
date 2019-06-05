import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LicenseErrorsComponent } from './license-errors.component';
import { of } from 'rxjs';
// import { EntitlementFacade } from '../../+state/entitlement.facade';

describe('LicenseErrorsComponent', () => {
  let component: LicenseErrorsComponent;
  let fixture: ComponentFixture<LicenseErrorsComponent>;

  beforeEach(async(() => {

    const entitlementFacade = <any> {
      get error$() {
        return of();
      }
    };

    TestBed.configureTestingModule({
      declarations: [ LicenseErrorsComponent ],
      providers: [
        // { provide : EntitlementFacade, useFactory: () => entitlementFacade }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LicenseErrorsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
