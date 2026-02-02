import { waitForAsync, TestBed, ComponentFixture } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { InvalidLicenseComponent } from './invalid-license.component';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MepInfographicComponent } from '@hcworkspace/shared/user-interface/mep-infographic';
import { MockComponent } from 'ng-mocks';

describe('InvalidLicenseComponent', () => {
  let component: InvalidLicenseComponent;
  let fixture: ComponentFixture<InvalidLicenseComponent>;

  const mepAuthenticateFacadeStub = {
    logout: () => true,
    deleteSession: () => {},
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
              defaultLang: 'en',
            }
          })
        ],
        declarations: [InvalidLicenseComponent, MockComponent(MepInfographicComponent)],
        providers: [{ provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        provideZoneChangeDetection()
      ],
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
    const component = fixture.componentInstance;
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const logoutSpy = jest.spyOn(mepAuthenticateFacade, 'logout').mockImplementation(() => {});

    component.logout();
    expect(logoutSpy).toHaveBeenCalled();
  });

  describe('ngOnInit', () => {
    it('should delete the users session', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      jest.spyOn(mepAuthenticateFacade, 'deleteSession').mockReturnValue();

      TestBed.createComponent(InvalidLicenseComponent);

      expect(mepAuthenticateFacade.deleteSession).toHaveBeenCalled();
    });
  });
});
