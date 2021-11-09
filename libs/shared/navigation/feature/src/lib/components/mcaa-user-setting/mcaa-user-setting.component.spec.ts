import { fakeAsync, flush, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { NavigationConfig, NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { TranslocoDirective } from '@ngneat/transloco';
import { MockDirective, MockProvider, MockService } from 'ng-mocks';
import { NAVIGATION_STATE_SERVICE } from '../../application-services/state.service';
import { McaaUserSettingComponent } from './mcaa-user-setting.component';

describe('McaaUserSettingComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [McaaUserSettingComponent, MockDirective(TranslocoDirective)],
      providers: [
        {
          provide: NavigationConfig,
          useFactory: () =>
            MockService(NavigationConfig, {
              mcaaPageRoute: 'mcaaTestRoute',
              mcaaPageReloadRoute: 'mcaaReloadTestRoute',
            }),
        },
        {
          provide: NAVIGATION_STATE_SERVICE,
          useFactory: () => MockProvider(NAVIGATION_STATE_SERVICE),
        },
        {
          provide: NavigationFacade,
          useFactory: () =>
            MockService(NavigationFacade, {
              setUserSettingsPopover() {},
            }),
        },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(McaaUserSettingComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should call router.navigate when "addMcaaToken()" is called', () => {
    const router = TestBed.inject(Router);
    const navigateSpy = spyOn(router, 'navigate');

    const fixture = TestBed.createComponent(McaaUserSettingComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.addMcaaToken();

    expect(navigateSpy).toHaveBeenCalledWith(['/mcaaTestRoute']);
  });

  it('should not call router.navigate when "addMcaaToken()" is called but user is on the same page', fakeAsync(() => {
    const router = TestBed.inject(Router);
    const navigateByUrlSpy = spyOn(router, 'navigateByUrl').and.returnValue(Promise.resolve(true));

    const fixture = TestBed.createComponent(McaaUserSettingComponent);
    const component = fixture.componentInstance;

    spyOn<any>(component, 'getWindow').and.returnValue({ location: { href: 'mcaaTestRoute' } });

    fixture.detectChanges();
    flush();

    component.addMcaaToken();

    expect(navigateByUrlSpy).toHaveBeenCalled();
  }));

  it('should trigger a setUserSettingsPopover action with false when "addMcaaToken()" is called', () => {
    const navigationFacade = TestBed.inject(NavigationFacade);
    const setUserSettingsPopoverSpy = spyOn(navigationFacade, 'setUserSettingsPopover').and.callFake(() => {});

    const router = TestBed.inject(Router);
    const navigateSpy = spyOn(router, 'navigate');

    const fixture = TestBed.createComponent(McaaUserSettingComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.addMcaaToken();

    expect(navigateSpy).toHaveBeenCalled();
    expect(setUserSettingsPopoverSpy).toHaveBeenCalledWith(false);
  });
});
