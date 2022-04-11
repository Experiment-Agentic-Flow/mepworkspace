import { defer, of, interval, animationFrameScheduler } from "rxjs";
import { map, takeWhile, concat } from "rxjs/operators";
export const msElapsed = (scheduler) => defer(() => {
    const start = scheduler.now();
    return interval(0, scheduler).pipe(map(() => scheduler.now() - start));
});
export const duration = (ms, scheduler = animationFrameScheduler) => msElapsed(scheduler).pipe(map((ems) => ems / ms), takeWhile(t => t <= 1), concat(of(1)));
export const easeLinear = (t) => t;
export const easeInQuad = (t) => t * t;
export const easeOutQuad = (t) => 1 - (1 - t) * (1 - t);
export const easeInOutQuad = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
export const singleTween = (ms, easing, start, end) => duration(ms).pipe(map(easing), map((t) => start + (end - start) * t));
//# sourceMappingURL=Animation.js.map