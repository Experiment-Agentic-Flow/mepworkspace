import { cold } from "jasmine-marbles";
import { switchMap } from "rxjs/operators";
import { HttpTestingController, HttpClientTestingModule } from "@angular/common/http/testing";
import { TestBed, inject } from "@angular/core/testing";
import { HttpClient } from "@angular/common/http";
import { httpStreamMocker } from "./http-stream-mocker";
import { from } from "rxjs";

describe('mockHttp', () => {
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ]
    });

    httpTestingController = TestBed.get(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should return an observable that emits result', inject([HttpClient], (http: HttpClient) => {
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


  fit('test', () => {
    const source$ = cold('---a', { a: ['a', 'b', 'c'] })
    //const req$ = cold('---a|', { a: 'some value' });

    const composed$ = source$.pipe(
      switchMap(v => from(v))
    )

    expect(composed$).toBeObservable(cold('---(abc)'), { a: 'a', b: 'b', c: 'c' });
  });
});