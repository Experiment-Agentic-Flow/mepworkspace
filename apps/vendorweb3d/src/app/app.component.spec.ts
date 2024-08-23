import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockService } from 'ng-mocks';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [AppComponent],
      providers: [
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              logout: () => true,
            }),
        },
      ],
    }).compileComponents();
  });

  it('should render title', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Welcome vendorweb3d');
  });

  it(`should have as title 'vendorweb3d'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('vendorweb3d');
  });

  it('should call logout', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const logoutSpy = jest.spyOn(mepAuthenticateFacade, 'logout');
    app.logout();
    expect(logoutSpy).toHaveBeenCalled();
  });
});
