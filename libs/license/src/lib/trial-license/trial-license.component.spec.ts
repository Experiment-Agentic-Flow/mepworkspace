import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TrialLicenseComponent } from './trial-license.component';
import { LicenseFacade } from '@hcworkspace/persist';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { MockComponent } from 'ng-mocks';
import { TrialPopupComponent } from '../trial-popup/trial-popup.component';

describe('TrialLicenseComponent', () => {
  let component: TrialLicenseComponent;
  let fixture: ComponentFixture<TrialLicenseComponent>;

  const licenseStub: LicenseFacade = <any> {
    requestTrial( ){},
    get trialRequestSucceeded$() { return;}
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TrialLicenseComponent, MockComponent(TrialPopupComponent) ],
      imports: [DevextremeTestDoublesModule ],
      providers: [
        { provide: LicenseFacade, useFactory: () => licenseStub }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TrialLicenseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it ('should set false on cancel', () => {
    component.cancel(null);
    expect(component.popupVisible).toBe(false);
  })

  it ('should request license on request', () => {
    const license = TestBed.get(LicenseFacade);
    const spy =  spyOn(license, 'requestTrial').and.callFake( () => {});
    component.request(null);
    expect(spy).toHaveBeenCalled();
  })

});
