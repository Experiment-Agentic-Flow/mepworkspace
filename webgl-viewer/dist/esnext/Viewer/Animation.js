import { defer, of, interval, animationFrameScheduler } from "rxjs";
import { map, takeWhile, concat } from "rxjs/operators";
export const msElapsed = (scheduler) => defer(() => {
    const start = scheduler.now();
    return interval(0, scheduler).pipe(map(() => scheduler.now() - start));
});
export const duration = (ms, scheduler = animationFrameScheduler) => msElapsed(scheduler).pipe(map((ems) => ems / ms), takeWhile(t => t <= 1), concat(of(1)));
export const EaseQuadOut = (t) => -t * (t - 2.0);
export const singleTween = (ms, easing, start, end) => duration(ms).pipe(map(easing), map((t) => start + (end - start) * t));
//# sourceMappingURL=Animation.js.map