import { fakeAsync, flush, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { TranslocoDirective } from '@ngneat/transloco';
import { MockDirective, MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { McaaUserSettingComponent } from './mcaa-user-setting.component';

describe('McaaUserSettingComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [McaaUserSettingComponent, MockDirective(TranslocoDirective)],
      providers: [
        {
          provide: NavigationFacade,
          useFactory: () =>
            MockService(NavigationFacade, {
              setUserSettingsPopover() {},
            }),
        },
        {
          provide: McaaFacade,
          useFactory: () => MockService(McaaFacade, { mcaaAuthDetails$: EMPTY }),
        },
        {
          provide: ApplicationSettingsFacade,
          useFactory: () => MockService(ApplicationSettingsFacade, { applicationSettings$: EMPTY }),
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

    expect(navigateSpy).toHaveBeenCalledWith(['/mcaaauthentication']);
  });

  it('should not call router.navigate when "addMcaaToken()" is called but user is on the same page', fakeAsync(() => {
    const router = TestBed.inject(Router);
    const navigateByUrlSpy = spyOn(router, 'navigateByUrl').and.returnValue(Promise.resolve(true));

    const fixture = TestBed.createComponent(McaaUserSettingComponent);
    const component = fixture.componentInstance;

    spyOn<any>(component, 'getWindow').and.returnValue({ location: { href: 'mcaaauthentication' } });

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

  describe('ngOnDestroy', () => {
    it('should call next on the unsubscribe subject', () => {
      const fixture = TestBed.createComponent(McaaUserSettingComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(component.unsubscribe, 'next');
      spyOn(component.unsubscribe, 'complete');

      component.ngOnDestroy();

      expect(component.unsubscribe.next).toHaveBeenCalled();
      expect(component.unsubscribe.complete).toHaveBeenCalled();
    });
  });
});
