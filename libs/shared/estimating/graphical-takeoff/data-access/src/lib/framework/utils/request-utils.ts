import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class RequestUtils {
  private requestsByTag = {
    honorMostRecent: new Map<string, { inProgress: boolean; promise: Promise<any>; func: () => Promise<any> }>(),
    honorInProgress: new Map<string, Promise<any>>(),
  };

  async waitHonorMostRecent(tag: string) {
    const request = this.requestsByTag.honorMostRecent.get(tag);
    if (request?.inProgress) {
      await request.promise;
    }
  }

  /**
   * Honors the last given function regardless of the time it takes to resolve any launched request.
   *
   * Notes:
   * * Any launched function will be ran until resolved/rejected.
   * * Most recent function will be launched after any in progress are resolved/rejected.
   * * Functions requested between one in progress and the most recent one are ignored.
   */
  honorMostRecent(tag: string, func: () => Promise<any>) {
    if (!this.requestsByTag.honorMostRecent.has(tag)) {
      this.requestsByTag.honorMostRecent.set(tag, {
        inProgress: false,
        promise: Promise.resolve(),
        func: null,
      });
    }
    this.requestsByTag.honorMostRecent.get(tag).func = func;

    return this.launchFunc_honorMostRecent(tag);
  }

  private launchFunc_honorMostRecent(tag: string) {
    const request = this.requestsByTag.honorMostRecent.get(tag);
    if (request.inProgress) {
      return request.promise;
    }

    request.inProgress = true;
    request.promise = request
      .func()
      .catch((rejection) => {
        console.warn(`Rejection in func of honorMostRecent by tag "${tag}".`, rejection);
      })
      .then(() => {
        request.inProgress = false;
        if (request.func) {
          return this.launchFunc_honorMostRecent(tag);
        }
      });
    request.func = null;

    return request.promise;
  }

  /**
   * Returns the promise result of an in progress func with the same tag.
   * Does not launch any additional func(s) if one is in progress.
   */
  honorInProgress(tag: string, func: () => Promise<any>): Promise<any> {
    if (!this.requestsByTag.honorInProgress.has(tag)) {
      const funcResult = func();
      this.requestsByTag.honorInProgress.set(tag, funcResult);
      funcResult
        .catch((rejection) => {
          console.warn(`Rejection in func of honorInProgress by tag "${tag}".`, rejection);
        })
        .then(() => {
          this.requestsByTag.honorInProgress.delete(tag);
        });
    }
    return this.requestsByTag.honorInProgress.get(tag);
  }
}
