import { TestBed, inject } from '@angular/core/testing';
import { throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { MockDataInterceptService } from './mock-data-interceptor.service';

// Disabling these tests as the interceptor is only for temporaily mocking data for feature testing. The file has already been excluded from coverage.
xdescribe('MockDataInterceptService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [MockDataInterceptService],
    });
  });

  it('should be created', inject([MockDataInterceptService], () => {
    const subject = TestBed.inject(MockDataInterceptService);
    expect(subject).toBeTruthy();
  }));

  it('should redirect Topaz "load distributor" requests to the Angular In-memory Web API', () => {
    const nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine
      .createSpy('handle')
      .and.returnValue(throwError(new HttpErrorResponse({ status: 500 })));

    const fakeRequest = <any>{
      clone(request) {
        return { ...request };
      },
      url: 'dev-topaz.mepdevelopment.net/distributor-relationship/v3',
      method: 'GET',
    };

    const subject = TestBed.inject(MockDataInterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(
      () => {},
      () => {}
    );

    expect(nextHandlerStub.handle).toHaveBeenCalledWith(jasmine.objectContaining({ url: 'api/distributors' }));
  });

  it('should redirect Topaz "search distributors" requests to the Angular In-memory Web API', () => {
    const nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine
      .createSpy('handle')
      .and.returnValue(throwError(new HttpErrorResponse({ status: 500 })));

    const fakeRequest = <any>{
      clone(request) {
        return { ...request };
      },
      url: 'dev-topaz.mepdevelopment.net/distributor-relationship/v3?zipCode=12345',
      method: 'GET',
    };

    const subject = TestBed.inject(MockDataInterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(
      () => {},
      () => {}
    );

    expect(nextHandlerStub.handle).toHaveBeenCalledWith(jasmine.objectContaining({ url: 'api/distributors' }));
  });

  it('should redirect Topaz delete distributor requests to the Angular In-memory Web API', () => {
    const nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine
      .createSpy('handle')
      .and.returnValue(throwError(new HttpErrorResponse({ status: 500 })));

    const fakeRequest = <any>{
      clone(request) {
        return { ...request };
      },
      url: 'dev-topaz.mepdevelopment.net/distributor-relationship/v3/1',
      method: 'DELETE',
    };

    const subject = TestBed.inject(MockDataInterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(
      () => {},
      () => {}
    );

    expect(nextHandlerStub.handle).toHaveBeenCalledWith(jasmine.objectContaining({ url: 'api/distributors/1' }));
  });

  it('should NOT redirect non-Topaz distributor requests to the Angular In-memory Web API', () => {
    const nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine
      .createSpy('handle')
      .and.returnValue(throwError(new HttpErrorResponse({ status: 500 })));

    const fakeRequest = <any>{
      clone(request) {
        return { ...request };
      },
      url: 'someurl',
      method: 'GET',
    };

    const subject = TestBed.inject(MockDataInterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(
      () => {},
      () => {}
    );

    expect(nextHandlerStub.handle).not.toHaveBeenCalledWith(jasmine.objectContaining({ url: 'api/distributors/' }));
  });
});
