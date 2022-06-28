import { waitForAsync, TestBed, ComponentFixture } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { InvalidLicenseComponent } from './invalid-license.component';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

fdescribe('InvalidLicenseComponent', () => {
  let component: InvalidLicenseComponent;
  let fixture: ComponentFixture<InvalidLicenseComponent>;

  const mepAuthenticateFacadeStub = {
    logout: () => true,
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule],
        declarations: [InvalidLicenseComponent],
        providers: [
            { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        ]
      }).compileComponents();
    })
  );
  
  beforeEach(() => {
    fixture = TestBed.createComponent(InvalidLicenseComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call logout', () => {
    const fixture = TestBed.createComponent(InvalidLicenseComponent);
    const app = fixture.componentInstance;
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const logoutSpy = spyOn(mepAuthenticateFacade, 'logout').and.callFake(() => { });
    app.logout();
    expect(logoutSpy).toHaveBeenCalled();
  });
});
