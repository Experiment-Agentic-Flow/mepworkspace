import { Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class IntervalUtils {
  /**
   * Continuously calls the callback function until the current Angular component is destroyed.
   *
   * @note Can only be called from within an
   * {@link https://angular.io/guide/dependency-injection-context | Angular injection context}, because it depends on
   * {@link takeUntilDestroyed}.
   */
  intervalUntilDestroyed(callback: () => void, intervalMs: number) {
    interval(intervalMs).pipe(takeUntilDestroyed()).subscribe(callback);
  }
}
