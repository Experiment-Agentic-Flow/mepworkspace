export declare const msElapsed: (scheduler: any) => import("rxjs").Observable<number>;
export declare const duration: (ms: number, scheduler?: any) => import("rxjs").Observable<number>;
export declare const easeLinear: (t: number) => number;
export declare const easeInQuad: (t: number) => number;
export declare const easeOutQuad: (t: number) => number;
export declare const easeInOutQuad: (t: number) => number;
export declare const singleTween: (ms: number, easing: (t: number) => number, start: number, end: number) => import("rxjs").Observable<number>;
