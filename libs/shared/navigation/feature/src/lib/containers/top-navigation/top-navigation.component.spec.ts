import { TestBed } from '@angular/core/testing';
import { EMPTY } from 'rxjs';

import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxTooltipComponent } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';

import { UserSettingsMenuComponent } from '@hcworkspace/shared/navigation/feature';

import { NavigationService } from '../../../../../../../../apps/hcui/src/app/services/navigation.service';
import { ProductSetupService } from '../../../../../../../../apps/hcui/src/app/services/product-setup.service';
import { TopNavigationComponent } from './top-navigation.component';

describe('TopNavigationComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        TopNavigationComponent,
        MockComponent(DxTooltipComponent),
        MockComponent(UserSettingsMenuComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: NavigationService, useFactory: () => MockService(NavigationService, { menuItems$: EMPTY }) },
        {
          provide: ProductSetupService,
          useFactory: () =>
            MockService(ProductSetupService, {
              getHeaderIcon() {
                return '';
              },
            }),
        },
      ],
    }).compileComponents();
  });

  it('should create the TopNavigationComponent', () => {
    const fixture = TestBed.createComponent(TopNavigationComponent);
    const subject = fixture.componentInstance;
    expect(subject).toBeTruthy();
  });

  it('should set currentTopBarElements to default value if topBarElements input value is undefined', () => {
    const fixture = TestBed.createComponent(TopNavigationComponent);
    const subject = fixture.componentInstance;
    fixture.detectChanges();

    subject.topBarElements = undefined;

    expect(subject.currentTopBarElements).toEqual({
      isGainsightIconHidden: false,
      isMenuIconAndEstimateNameHidden: false,
      isSettingsCogHidden: false,
      isUserSettingsHidden: false,
      isEstimateIconLinkActive: true,
    });
  });

  it('should set currentTopBarElements to topBarElements input value if is not undefined', () => {
    const fixture = TestBed.createComponent(TopNavigationComponent);
    const subject = fixture.componentInstance;
    fixture.detectChanges();

    const inputValue = {
      isGainsightIconHidden: true,
      isMenuIconAndEstimateNameHidden: false,
      isSettingsCogHidden: false,
      isUserSettingsHidden: false,
      isEstimateIconLinkActive: true,
    };

    subject.topBarElements = inputValue;

    expect(subject.currentTopBarElements).toEqual(inputValue);
  });

  it('should set header icon', () => {
    const productSetupService: ProductSetupService = TestBed.inject(ProductSetupService);
    const productSetupServiceSpy = spyOn(productSetupService, 'getHeaderIcon');

    const fixture = TestBed.createComponent(TopNavigationComponent);
    fixture.detectChanges();

    expect(productSetupServiceSpy).toHaveBeenCalled();
  });

  it('should emit hamburgerButtonIsClicked event when call toggleSidebar', () => {
    const fixture = TestBed.createComponent(TopNavigationComponent);
    const subject = fixture.componentInstance;
    fixture.detectChanges();

    const hamburgerButtonIsClickedSpy = spyOn(subject.hamburgerButtonIsClicked, 'emit');
    subject.toggleSidebar();

    fixture.detectChanges();

    expect(hamburgerButtonIsClickedSpy).toHaveBeenCalledWith();
  });

  it('should emit homeButtonClicked event', () => {
    const fixture = TestBed.createComponent(TopNavigationComponent);
    const subject = fixture.componentInstance;
    const homeSpy = spyOn(subject.homeButtonClicked, 'emit');

    subject.goToHome();

    expect(homeSpy).toHaveBeenCalled();
  });
});
