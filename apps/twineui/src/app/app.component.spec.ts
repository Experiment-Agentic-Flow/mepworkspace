import { TestBed, async } from '@angular/core/testing';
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
  beforeEach(async(() => {

    const storeStub = {
      select() { return empty(); },
      pipe() { return empty(); }
    }

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, UiCommonModule, HttpClientModule],
      declarations: [AppComponent, DxPopoverStubComponent, MepActiveUserStubComponent,
        MepParentNavStubComponent, DxTemplateStubDirective, BusyStubDirective, TwineLocComponent,
        SnackbarComponent, HeaderComponent, IconButtonComponent, UserAvatarComponent, PrimaryButtonComponent],
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: PersistConfigService, useValue: {}},
        { provide: TwinePersistConfigService, useValue: {logRocketProjectId: "4ozw0m/twine-localhost"}},
        { provide: MepAuthConfigService, useValue: {}},
        { provide: LoggerConfigService, useValue: {}}
      ]
    }).compileComponents();
  }));

  it('should create the app', async(() => {

    const fixture = TestBed.createComponent(AppComponent);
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
});
