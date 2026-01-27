import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { OAuthModule } from 'angular-oauth2-oidc';
import { MockModalService } from '../../../../testing/mocks/mock-modal.service';
import { ComponentLoaderFactory } from 'ngx-bootstrap/component-loader';
import { PositioningService } from 'ngx-bootstrap/positioning';
import { TooltipConfig, TooltipModule } from 'ngx-bootstrap/tooltip';
import { ReportsService } from '../../../../../src/app/services/reports.service';
import { StateService } from '../../../../../src/app/services/state.service';
import { UserService } from '../../../../../src/app/services/user.service';
import { MockReportsService } from '../../../../../src/testing/mocks/mock-reports.service';
import { MockStateService } from '../../../../../src/testing/mocks/mock-state.service';
import { MockUserService } from '../../../../../src/testing/mocks/mock-user.service';
import { MockFactory } from '../../../../testing/mock-factory';
import { CustomerRole } from '../../../models/customer-role';
import { EmbedTokenViewModel } from '../../../models/embed-token-view-model';
import { ModalService } from '../../../services/modal.service';

import { InternalNotificationService } from '../../../services/internal-notification.service';
import { MockInternalNotificationService } from '../../../../testing/mocks/mock-internal-notification.service';


import { HomeManufacturerComponent } from './home-manufacturer.component';
import { of, throwError } from 'rxjs';

describe('HomeManufacturerComponent', () => {
  let component: HomeManufacturerComponent;
  let fixture: ComponentFixture<HomeManufacturerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HomeManufacturerComponent ],
      providers: [
        { provide: StateService, useClass: MockStateService },
        { provide: ReportsService, useClass: MockReportsService },
        { provide: StateService, useClass: MockStateService },
        { provide: UserService, useClass: MockUserService },
        { provide: ModalService, useClass: MockModalService},
        { provide: InternalNotificationService, useClass: MockInternalNotificationService},
        ComponentLoaderFactory,
        PositioningService,
        TooltipConfig,
        provideZoneChangeDetection()
      ],
      imports: [
        OAuthModule.forRoot(),
        HttpClientTestingModule,
        RouterModule.forRoot([]),
        TooltipModule]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HomeManufacturerComponent);
    component = fixture.componentInstance;
    component.stateService.setEffectiveRole(CustomerRole.manufacturer);
    component.stateService.setEffectiveParentCustomer(MockFactory.getParentCompany());
    component.stateService.setEffectiveChildCustomer(MockFactory.getChildCompany());
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call embedReport() 6 times when calling initReportsExternal()', () => {
    const spy = jest.spyOn(component, 'embedReport');
    const state = TestBed.inject(StateService);
    state.setEffectiveRole(CustomerRole.manufacturer);
    state.setEffectiveParentCustomer(MockFactory.getParentCompany());
    state.setEffectiveChildCustomer(MockFactory.getParentCompany());
    component.ngAfterViewInit();
    expect(spy).toHaveBeenCalledTimes(6);
  });

  it('should call embedReport() 6 times when calling initReportsChild()', () => {
    const spy = jest.spyOn(component, 'embedReport');
    const state = TestBed.inject(StateService);
    state.setEffectiveRole(CustomerRole.manufacturer);
    state.setEffectiveParentCustomer(MockFactory.getParentCompany());
    state.setEffectiveChildCustomer(MockFactory.getChildCompany());
    component.ngAfterViewInit();
    expect(spy).toHaveBeenCalledTimes(6);
  });

  it('should call embedReport() 6 times when calling initReportsInternal()', () => {
    const spy = jest.spyOn(component, 'embedReport');
    const state = TestBed.inject(StateService);
    state.setCurrentUser(MockFactory.getMockUserInternal());
    state.setEffectiveRole(CustomerRole.internal);
    state.setEffectiveParentCustomer({
      name: 'test',
      id: 999,
      role: CustomerRole.manufacturer
    });
    state.setEffectiveChildCustomer({
      name: 'test',
      id: 999,
      role: CustomerRole.manufacturer
    });
    component.ngAfterViewInit();
    expect(spy).toHaveBeenCalledTimes(6);
  });

  it('should create 6 tiles in the array', () => {
    component.createTiles();
    expect(component.reportTiles.length).toEqual(6);
  });

  it('should assign an element to each tile when calling addElementsToTabs', () => {
    component.createTiles();
    component.addElementsToTiles();

    for(const tile of component.reportTiles){
      expect(tile.element).not.toBeNull();
    }
  });

  it('should call logService.writeLine when calling setTokenExpirationListener', async () => {
    const spy = jest.spyOn(component.logService, 'writeLine');
    component.setTokenExpirationListener(new EmbedTokenViewModel(), 'id', null);
    expect(spy).toHaveBeenCalled();
  });

  it('should call initReportsInternal when calling setTokenExpirationListener after expiration', async () => {
    const spy = jest.spyOn(component, 'initReportsInternal');
    const state = TestBed.inject(StateService);
    state.setCurrentUser(MockFactory.getMockUserInternal());
    const token: EmbedTokenViewModel = {
      token: 'token',
      expiration: (new Date()).toString()
    };
    component.setTokenExpirationListener(token, 'id', null, 10);
    expect(spy).toHaveBeenCalled();
  });

  it('should call initReportsInternal when calling setTokenExpirationListener after expiration', async () => {
    const spy = jest.spyOn(component, 'initReportsInternal');
    const state = TestBed.inject(StateService);
    state.setCurrentUser(MockFactory.getMockUserInternal());
    const token: EmbedTokenViewModel = {
      token: 'token',
      expiration: (new Date()).toString()
    };
    component.setTokenExpirationListener(token, 'id', null, 10);
    expect(spy).toHaveBeenCalled();
  });

  it('should call initReportsChild when calling setTokenExpirationListener after expiration', async () => {
    const spy = jest.spyOn(component, 'initReportsChild');
    const state = TestBed.inject(StateService);
    state.setEffectiveRole(CustomerRole.manufacturer);
    state.setEffectiveParentCustomer(MockFactory.getParentCompany());
    state.setEffectiveChildCustomer(MockFactory.getChildCompany());
    const token: EmbedTokenViewModel = {
      token: 'token',
      expiration: (new Date()).toString()
    };
    component.setTokenExpirationListener(token, 'id', null, 10);
    expect(spy).toHaveBeenCalled();
  });

  it('should call initReportsExternal when calling setTokenExpirationListener after expiration', async () => {
    const spy = jest.spyOn(component, 'initReportsExternal');
    const state = TestBed.inject(StateService);
    state.setEffectiveRole(CustomerRole.manufacturer);
    state.setEffectiveParentCustomer(MockFactory.getParentCompany());
    state.setEffectiveChildCustomer(MockFactory.getParentCompany());
    const token: EmbedTokenViewModel = {
      token: 'token',
      expiration: (new Date()).toString()
    };
    component.setTokenExpirationListener(token, 'id', null, 10);
    expect(spy).toHaveBeenCalled();
  });

  it('should call requestPremium in sendMarketingEmail', () => {
    const spy = jest.spyOn(component.internalNotificationService, 'sendRequestPremium').mockReturnValue(of(''));
    component.sendMarketingEmail();
    expect(spy).toHaveBeenCalledWith('Dashboard');
  });

  it('should navigate to the error page if requestPremium fails', () => {
    jest.spyOn(component.internalNotificationService, 'sendRequestPremium').mockReturnValue(throwError({status:500}));
    const spy = jest.spyOn(component.errorService, 'navigateToErrorPage');
    component.sendMarketingEmail();
    expect(spy).toHaveBeenCalled();
  });
});
