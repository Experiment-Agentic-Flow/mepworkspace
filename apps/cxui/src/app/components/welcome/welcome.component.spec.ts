import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

import { WelcomeComponent } from './welcome.component';
import { MockService } from 'ng-mocks';

describe('WelcomeComponent', () => {
  let component: WelcomeComponent;
  let fixture: ComponentFixture<WelcomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WelcomeComponent ],
      imports: [RouterTestingModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              logout() {
                return true;
              },
            }),
        },
      ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WelcomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it(`should have as title 'ConstructionXchange'`, () => {
    const fixture = TestBed.createComponent(WelcomeComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('ConstructionXchange');
  });

  it('should call logout', () => {
    const fixture = TestBed.createComponent(WelcomeComponent);
    const app = fixture.componentInstance;
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const logoutSpy = spyOn(mepAuthenticateFacade, 'logout').and.callFake(() => {});
    app.logout();
    expect(logoutSpy).toHaveBeenCalled();
  });
});
