export declare const msElapsed: (scheduler: any) => import("rxjs").Observable<number>;
export declare const duration: (ms: number, scheduler?: any) => import("rxjs").Observable<number>;
export declare const EaseQuadOut: (t: number) => number;
export declare const singleTween: (ms: number, easing: (t: number) => number, start: number, end: number) => import("rxjs").Observable<number>;
