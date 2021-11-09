import { fakeAsync, flush, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { TranslocoDirective } from '@ngneat/transloco';
import { cold } from 'jasmine-marbles';
import { MockDirective, MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { McaaUserSettingComponent } from './mcaa-user-setting.component';

describe('McaaUserSettingComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule],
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
          provide: LicenseFacade,
          useFactory: () => MockService(LicenseFacade, { featureMCAALabor$: EMPTY }),
        },
        {
          provide: ApplicationSettingsFacade,
          useFactory: () => MockService(ApplicationSettingsFacade, { companySettings$: EMPTY }),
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

  [
    { featureMCAALabor: true, industry: DiscriminatorIndustry.Mechanical, showMcaa: true },
    { featureMCAALabor: true, industry: DiscriminatorIndustry.Electrical, showMcaa: false },
    { featureMCAALabor: false, industry: DiscriminatorIndustry.Mechanical, showMcaa: false },
    { featureMCAALabor: false, industry: DiscriminatorIndustry.Electrical, showMcaa: false },
  ].forEach(({ featureMCAALabor, industry, showMcaa }) => {
    it(`should set showMcaa to ${showMcaa} when featureMCAALabor is ${featureMCAALabor} and industry is ${industry}`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureMCAALabor$ = cold('a', { a: featureMCAALabor });
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.companySettings$ = cold('a', {
        a: <any>{ industry: industry },
      });

      const fixture = TestBed.createComponent(McaaUserSettingComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.showMcaa$).toBeObservable(cold('a', { a: showMcaa }));
    });
  });
});
