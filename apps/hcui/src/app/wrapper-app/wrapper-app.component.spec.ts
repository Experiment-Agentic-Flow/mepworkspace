import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EMPTY, of } from 'rxjs';

import { WrapperAppComponent } from './wrapper-app.component';
import { Component } from '@angular/core';

@Component({ selector: 'mep-root', template: '' })
class AppStubComponent {}
@Component({ selector: 'mep-new-layout', template: '' })
class NewLayoutStubComponent {}

describe('WrapperAppComponent', () => {
  let component: WrapperAppComponent;
  let fixture: ComponentFixture<WrapperAppComponent>;

  beforeEach(async () => {
    const licenseFacadeStub: LicenseFacade = <any>{
      get featureNewApplicationNavigation$() {
        return EMPTY;
      },
      get flagsLoaded$() {
        return EMPTY;
      }
    };

    await TestBed.configureTestingModule({
      declarations: [WrapperAppComponent, AppStubComponent, NewLayoutStubComponent],
      providers: [
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the newLayout parameter to true if the NewApplicationNavigation flag is present', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureNewApplicationNavigation$').and.returnValue(of(true));
    spyOnProperty(licenseFacade, 'flagsLoaded$').and.returnValue(of(true));
    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
    expect(component.isNewLayout).toEqual(true);
  });

  it('should set the newLayout parameter to false if the NewApplicationNavigation flag is not present', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureNewApplicationNavigation$').and.returnValue(of(false));
    spyOnProperty(licenseFacade, 'flagsLoaded$').and.returnValue(of(true));
    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
    expect(component.isNewLayout).toEqual(false);
  });

  it('should set the body height to 100% if the NewApplicationNavigation flag is present', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureNewApplicationNavigation$').and.returnValue(of(true));
    spyOnProperty(licenseFacade, 'flagsLoaded$').and.returnValue(of(true));
    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(document.body.style.height).toEqual("100%");
  });

  it('should set the body height to regular value if the NewApplicationNavigation flag is not present', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureNewApplicationNavigation$').and.returnValue(of(false));

    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(document.body.style.height).toEqual("calc(100% - 164px)");
  });

  it('ngOnDestroy() should set isAlive to false', () => {
    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;

    expect(component.isAlive).toBeTruthy();

    component.ngOnDestroy();

    expect(component.isAlive).toBeFalsy();
  });
});
