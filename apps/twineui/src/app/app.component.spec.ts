import { TestBed, async, ComponentFixture } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { Component, Input, Directive } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { of, empty } from 'rxjs';
import { By } from '@angular/platform-browser';
import { getTestScheduler } from 'jasmine-marbles';
import { MatIconModule } from '@angular/material/icon';
import { TwineLocComponent } from './TwineLocComponent';
import { SnackbarComponent } from "../../../../libs/twine-libraries/src/lib/common/snackbar/SnackbarComponent";
import { UiCommonModule } from '@hcworkspace/ui-common';
import { HttpClientModule } from '@angular/common/http';
import { HeaderComponent } from "../../../../libs/twine-libraries/src/lib/common/HeaderComponent";
import { UserAvatarComponent } from "../../../../libs/twine-libraries/src/lib/common/UserAvatarComponent";
import { IconButtonComponent } from "../../../../libs/twine-libraries/src/lib/common/buttons/IconButtonComponent";
import { PrimaryButtonComponent } from "../../../../libs/twine-libraries/src/lib/common/buttons/PrimaryButtonComponent";
import "../../../../libs/twine-libraries/src/lib/components/extensions/ArrayExtensions";
import { PersistConfigService } from '@hcworkspace/persist';
import { LoggerConfigService } from '@hcworkspace/logger';
import { MepAuthConfigService } from 'libs/mepauthenticate/src/lib/config/MepAuthConfigService';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { Key } from '@grapecity/wijmo';
import { FeatureFacade } from 'libs/twine-persist/src/lib/+state/feature/feature.facade';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AppconfigFacade } from '@hcworkspace/twine-persist';
import { Router } from "@angular/router";

const featureToggleData: any = {
  Twine_Estimate: true
};

const menuItems: any = [
  { text: 'en.libraries.costLibraries.title', link: '/libraries', icon: 'monetization_on', selected: true, id: 'left-nav-menu-item-cost-library' }
];
const featureMenuItems: any = [
  { text: 'en.estimates.title', link: '/estimates', icon: 'folder_project', selected: false, featureName: 'Twine_Estimate', id: 'left-nav-menu-item-estimate' }
];
const featureFacadeStub = {
  get featureFlagData$() {
    return of(featureToggleData);
  }
};

const appConfigFacadeStub = {
  get navMenuExpand$() {
    return of();
  },

  setNavMenuExpand(isMenuExpanded: boolean) { return of(); }
};

// tslint:disable-next-line:component-selector
@Component({ selector: 'dx-popover', template: '' })
class DxPopoverStubComponent {
  @Input() visible;
  @Input() closeOnOutsideClick;
}

// tslint:disable-next-line:component-selector
@Component({ selector: 'mep-active-user', template: '' })
class MepActiveUserStubComponent { }

// tslint:disable-next-line:component-selector
@Component({ selector: 'mep-parentnav', template: '' })
class MepParentNavStubComponent {
  @Input() menuData;
}

// tslint:disable-next-line:directive-selector
@Directive({ selector: '[dxTemplateOf]' })
class DxTemplateStubDirective {
  @Input() dxTemplateOf;
}

@Directive({ selector: '[mepBusy]' })
class BusyStubDirective {
  @Input() mepBusy;
  @Input() mepBusySize;
}

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;

  beforeEach(async(() => {

    const storeStub = {
      select() { return empty(); },
      pipe() { return empty(); }
    }

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, UiCommonModule, HttpClientModule, FeatureToggleModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [AppComponent, DxPopoverStubComponent, MepActiveUserStubComponent,
        MepParentNavStubComponent, DxTemplateStubDirective, BusyStubDirective, TwineLocComponent,
        SnackbarComponent, HeaderComponent, IconButtonComponent, UserAvatarComponent, PrimaryButtonComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store, useFactory: () => storeStub },
        { provide: PersistConfigService, useValue: {} },
        { provide: TwinePersistConfigService, useValue: { logRocketProjectId: "4ozw0m/twine-localhost" } },
        { provide: MepAuthConfigService, useValue: {} },
        { provide: LoggerConfigService, useValue: {} },
        { provide: FeatureFacade, useFactory: () => featureFacadeStub },
        { provide: AppconfigFacade, useFactory: () => appConfigFacadeStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    component.menuWidths = ['256px', '52px'];
    fixture.detectChanges();
  });

  it('should create the app', async(() => {
    const subject = fixture.debugElement.componentInstance;
    expect(subject).toBeTruthy();
  }));

  // it('should display a large busy indicator when the app is busy', async(() => {
  //   const storeStub = TestBed.get(Store);
  //   spyOn(storeStub, 'select').and.returnValue(of(true))
  //   const fixture = TestBed.createComponent(AppComponent);

  //   fixture.detectChanges();
  //   const mepBusy = fixture.debugElement
  //     .queryAll(By.directive(BusyStubDirective))
  //     .map(e => e.injector.get(BusyStubDirective))[0];

  //   fixture.detectChanges();

  //   getTestScheduler().flush();
  //   expect(mepBusy.mepBusySize).toBe('large')
  //   expect(mepBusy.mepBusy).toBeTruthy();
  // }));

  it('should expand menu', async(() => {
    component.isMenuExpanded = true;
    component.clickMenuExpandCollapse();

    expect(component.isMenuExpanded).toBe(true);
  }));

  it('navigation menu expand width', async(() => {
    component.isMenuExpanded = true;
    component.navMenuWidth();

    expect(component.menuWidth).toBe('256px');
  }));

  it('navigation menu collapsed width', async(() => {
    component.isMenuExpanded = false;
    component.navMenuWidth();

    expect(component.menuWidth).toBe('52px');
  }));

  it('menu onKey press using enter key', async(() => {
    let menuText = 'en.estimates.title';
    let menuLink = 'estimates';
    fixture.detectChanges();
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    component.onKeyMenu({ keyCode: Key.Enter } as KeyboardEvent, menuText, menuLink);
    component.clickMenu(menuText);

    expect(routerSpy).toHaveBeenCalledWith([menuLink]);
  }));

  it('menu onKey press using space key', async(() => {
    let menuText = 'en.libraries.costLibraries.title';
    let menuLink = 'estimates';
    fixture.detectChanges();
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    component.onKeyMenu({ keyCode: Key.Space } as KeyboardEvent, menuText, menuLink);
    component.clickMenu(menuText);

    expect(routerSpy).toHaveBeenCalledWith([menuLink]);
  }));

  it('signout application', async(() => {
    let externalRedirect = 'externalRedirect';
    fixture.detectChanges();
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    component.signOut();

    expect(routerSpy).toHaveBeenCalledWith([externalRedirect, { externalUrl: undefined }]);
  }));

  it('menu onKeyExpandCollapse press using enter key', async(() => {
    component.onKeyExpandCollapse({ keyCode: Key.Enter } as KeyboardEvent);
    component.isMenuExpanded = true;
    component.clickMenuExpandCollapse();

    expect(component.isMenuExpanded).toBe(true);
  }));

  it('menu onKeyExpandCollapse press using space key', async(() => {
    component.onKeyExpandCollapse({ keyCode: Key.Space } as KeyboardEvent);
    component.isMenuExpanded = true;
    component.clickMenuExpandCollapse();

    expect(component.isMenuExpanded).toBe(true);
  }));

  it('menu items', async(() => {
    component.loadMenuItems();
    expect(component.menuItems).toEqual(menuItems);
    expect(component.featureMenuItems).toEqual(featureMenuItems);
  }));

  it('should check ngOnInit calls - navMenuExpand', () => {
    let appConfigFacade = TestBed.get(AppconfigFacade);
    let isMenuExpand = spyOnProperty(appConfigFacade, 'navMenuExpand$', 'get');
    component.isMenuExpanded = false;
    isMenuExpand.and.returnValue(of(false));
    component.ngOnInit();
    expect(component.isMenuExpanded).toBeFalsy();
  });

});
