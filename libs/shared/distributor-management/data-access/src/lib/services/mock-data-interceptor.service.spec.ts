import { TestBed, inject } from '@angular/core/testing';
import { throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { MockDataInterceptService } from './mock-data-interceptor.service';

describe('MockDataInterceptService', () => {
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

  it('should redirect Topaz distributor requests to the Angular In-memory Web API', () => {
    const nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine
      .createSpy('handle')
      .and.returnValue(throwError(new HttpErrorResponse({ status: 500 })));

    const fakeRequest = <any>{
      clone(request) {
        return { ...request };
      },
      url: 'dev-topaz.mepdevelopment.net/distributors',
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
      url: 'dev-topaz.mepdevelopment.net/distributors/1',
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
    };

    const subject = TestBed.inject(MockDataInterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(
      () => {},
      () => {}
    );

    expect(nextHandlerStub.handle).not.toHaveBeenCalledWith(jasmine.objectContaining({ url: 'api/distributors/' }));
  });
});
