import { HttpTestingController } from "@angular/common/http/testing";
import { Observable, merge } from "rxjs";
import { cold } from "jasmine-marbles";
import { tap, filter } from "rxjs/operators";

export function httpStreamMocker<T>(httpController: HttpTestingController, obs: Observable<T>, marbles: string, flushConfig: any): Observable<T> {
  return merge(
    obs,
    cold(marbles, flushConfig).pipe(
      tap(httpFlush => httpController.expectOne(httpFlush).flush(httpFlush.value)),
      filter(() => false)),
  );
}
