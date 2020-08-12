import { defer, of, interval, animationFrameScheduler } from "rxjs";

import { map, takeWhile, concat } from "rxjs/operators";

export const msElapsed = (scheduler: any) =>
    defer(() => {
        const start = scheduler.now();
        return interval(0, scheduler).pipe(map(() => scheduler.now() - start));
    });

export const duration = (ms: number, scheduler = animationFrameScheduler as any) =>
    msElapsed(scheduler).pipe(
        map((ems: number) => ems / ms),
        takeWhile(t => t <= 1),
        concat(of(1))
    );

export const EaseQuadOut = (t: number) => -t * (t - 2.0);

export const singleTween = (ms: number, easing: (t: number) => number, start: number, end: number) =>
    duration(ms).pipe(
        map(easing),
        map((t: number) => start + (end - start) * t)
    );
