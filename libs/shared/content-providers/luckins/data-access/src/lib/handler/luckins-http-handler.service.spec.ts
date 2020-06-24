import { IpAddressFacade } from '@hcworkspace/ipaddress';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { HTTP_LUCKINS_INTERCEPTORS } from './../httpclient/luckins-http-client.service';
import { LuckinsHttpHandlerService } from './luckins-http-handler.service';
import {HttpBackend, HttpEvent, HttpInterceptor, HttpHandler, HttpRequest, HTTP_INTERCEPTORS} from '@angular/common/http';
import { of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { LuckinsHttpInterceptService } from '../interceptors/luckins-http-intercept.service';
import { InjectionToken } from '@angular/core';
import { LuckinsConfig } from '../config/luckins.config';

describe('LuckinsHttpHandlerService', () => {
  let subject: LuckinsHttpHandlerService;
  beforeEach(() => {
   
  });

  beforeEach(() => { 
    const httpbackend = <any>{
      handle() {
        return of();
      }
    };
    const injector = <any>{
      get() {
        return of();
      }
    };
    subject = new LuckinsHttpHandlerService(httpbackend, injector, HTTP_LUCKINS_INTERCEPTORS);
  });

  it('should be defined', () => {
    expect(subject).toBeDefined();
  });

  it('should call the Luckins interceptor on the first handling of request', () => {
    const luckinsInterceptorMock = { intercept: jasmine.createSpy('intercept')  };
    injector.get = () => [luckinsInterceptorMock];
    service.handle(<any>{});

    expect(luckinsInterceptorMock.intercept).toHaveBeenCalled();
  });

  it('should call the existing Luckins interceptor on subsequent handlings of a request', () => {
    const luckinsInterceptorMock = { intercept: jasmine.createSpy('intercept')  };
    injector.get = jasmine.createSpy('get').and.returnValue([luckinsInterceptorMock]);
    service.handle(<any>{});
    service.handle(<any>{});

    expect(injector.get).toHaveBeenCalledTimes(1);
    expect(luckinsInterceptorMock.intercept).toHaveBeenCalledTimes(2);
  });
});
