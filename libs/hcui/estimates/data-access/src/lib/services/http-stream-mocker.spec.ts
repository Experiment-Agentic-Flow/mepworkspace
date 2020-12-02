import { switchMap, delayWhen, merge, delay } from "rxjs/operators";
import { HttpTestingController, HttpClientTestingModule } from "@angular/common/http/testing";
import { TestBed, inject } from "@angular/core/testing";
import { HttpClient } from "@angular/common/http";
import { httpStreamMocker } from "./http-stream-mocker";
import { TestScheduler } from "rxjs/testing";
import { cold } from "jasmine-marbles";

describe('mockHttp', () => {
  let httpTestingController: HttpTestingController;
  const scheduler = new TestScheduler((actual, expected) => {
    expect(actual).toEqual(expected);
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ]
    });

    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should emit only the last result when one request is switch mapped to another', inject([HttpClient], (http: HttpClient) => {
    const test$ = http.get('www.domain.com/things').pipe(
      switchMap(() => http.get('www.domain.com/cosas'))
    );

    const testWithMockHttp$ = httpStreamMocker(
      httpTestingController,
      test$,
      '--a--b|',
      {
        a: { url: 'www.domain.com/things', method: 'GET', value: 'things' },
        b: { url: 'www.domain.com/cosas', method: 'GET', value: 'cosas' }
      });

    expect(testWithMockHttp$).toBeObservable(cold('-----a|', { a: 'cosas' }));
  }));

  it('should emit both results when one request is merged with another another', inject([HttpClient], (http: HttpClient) => {
    const test$ = http.get('www.domain.com/things').pipe(
      merge(http.get('www.domain.com/cosas'))
    );

    const testWithMockHttp$ = httpStreamMocker(
      httpTestingController,
      test$,
      '--a--b|',
      {
        a: { url: 'www.domain.com/things', method: 'GET', value: 'things' },
        b: { url: 'www.domain.com/cosas', method: 'GET', value: 'cosas' }
      });

    expect(testWithMockHttp$).toBeObservable(cold('--a--b|', { a: 'things', b: 'cosas' }));
  }));
});