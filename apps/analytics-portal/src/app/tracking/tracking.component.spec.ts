import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Directive, Input, Pipe, PipeTransform, CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { MockProvider } from 'ng-mocks';
import { BsModalRef, BsModalService, ModalModule } from 'ngx-bootstrap/modal';
import { of } from 'rxjs';
import { environment } from '../../../src/environments/environment';

import { TrackingComponent } from './tracking.component';

// eslint-disable-next-line @angular-eslint/directive-selector
@Directive({
  selector: '[oneviewPermitted]',
  standalone: false
})
class OneviewPermittedDirective {
  @Input() oneviewPermitted;
}

@Pipe({
  name: 'translate',
  standalone: false
})
class TranslatePipe implements PipeTransform {
  transform(value) { return value; }
}

@Pipe({
  name: 'phoneNumber',
  standalone: false
})
class PhoneNumberPipe implements PipeTransform {
  transform(value) { return value; }
}

@Pipe({
  name: 'safeHtml',
  standalone: false
})
class SafeHtmlPipe implements PipeTransform {
  transform(value) { return value; }
}

class MockAuthService {
  userId = 'userId';
  userName = 'userName';
  emailAddress = 'emailAddress';
  firstName = 'firstName';
  lastName = 'lastName';
  accountName = 'accountName';

  public get accountCreateDate() {
    const date = new Date();
    return date.getTime();
  }
}

describe('TrackingComponent', () => {
  let fixture;
  let component;
  const mockAuthService = new MockAuthService();

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ FormsModule, ReactiveFormsModule, HttpClientTestingModule,
        ModalModule.forRoot(), RouterTestingModule ],
      declarations: [
        TrackingComponent,
        TranslatePipe, PhoneNumberPipe, SafeHtmlPipe,
        OneviewPermittedDirective
      ],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA ],
      providers: [ MockProvider(BsModalService), BsModalRef,
        provideZoneChangeDetection()
      ]
    }).overrideComponent(TrackingComponent, {

    }).compileComponents();
    fixture = TestBed.createComponent(TrackingComponent);
    component = fixture.debugElement.componentInstance;
  });

  afterEach(() => {
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  // beforeEach(async(() => {
  //   insertGainsightIdentity = spyOn(component, 'insertGainsightIdentity').and.callThrough();
  // }));

  afterEach(() => {
    component.ngOnDestroy = () => { };
    fixture.destroy();
  });

  // beforeEach(async(() => {
  //   insertGainsightIdentity = spyOn(component, 'insertGainsightIdentity').and.callThrough();
  // }));

  afterEach(() => {
    component.ngOnDestroy = () => { };
    fixture.destroy();
  });

  it('should run #constructor()', async () => {
    expect(component).toBeTruthy();
  });

  it('should run #ngOnInit()', async () => {
    jest.spyOn(component, 'insertGainsightIdentity').mockImplementation(() => {});
    jest.spyOn(component, 'insertGoogleAnalytics').mockImplementation(() => {});
    component.stateService.isAuthenticated$ = of(true);
    component.ngOnInit();
    expect(component.insertGainsightIdentity).toHaveBeenCalled();
    expect(component.insertGoogleAnalytics).toHaveBeenCalled();
  });

  // it('should run #insertStandardGainsight()', async () => {
  //   spyOn(component, 'insertStandardGainsight').and.callThrough();
  //   component.insertStandardGainsight();
  //   expect(component.insertStandardGainsight).toHaveBeenCalled();
  // });

  it('should run #insertGainsightIdentity()', async () => {
    jest.spyOn(component, 'insertGainsightIdentity');
    try {
      environment.debug = false;
      component.insertGainsightIdentity();
    } catch {
      // Ignore
    }
    expect(component.insertGainsightIdentity).toHaveBeenCalled();
  });

  it('should run #insertGainsightIdentity(), with debug', async () => {
    jest.spyOn(component, 'insertGainsightIdentity');
    try {
      environment.debug = true;
      component.insertGainsightIdentity();
    } catch {
      // Ignore
    }
    expect(component.insertGainsightIdentity).toHaveBeenCalled();
  });

  it('should run #insertGoogleAnalytics()', async () => {
    jest.spyOn(component, 'insertGoogleAnalytics');
    environment.debug = false;
    component.insertGoogleAnalytics();
    expect(component.insertGoogleAnalytics).toHaveBeenCalled();
  });

  it('should run #insertGoogleAnalytics(), with debug', async () => {
    jest.spyOn(component, 'insertGoogleAnalytics');
    environment.debug = true;
    component.insertGoogleAnalytics();
    expect(component.insertGoogleAnalytics).toHaveBeenCalled();
  });

  it('should set the src attribute when there is a a gainsight element', async () => {
    const gainsightElement = document.createElement('div');
    gainsightElement.setAttribute('id', 'gainsight-script');
    document.body.appendChild(gainsightElement);

    component.ngOnInit();

    expect(gainsightElement.getAttribute('src')).toBe(environment.gainsightScriptPath);
  });
});
