import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class RequestUtils {
  private requestsByTag = {
    honorInProgress: new Map<string, Promise<any>>(),
  };

  public honorInProgress(tag, func): Promise<any> {
    if (!this.requestsByTag.honorInProgress.has(tag)) {
      const funcResult = func();
      this.requestsByTag.honorInProgress.set(tag, funcResult);
      funcResult.catch().then(() => {
        this.requestsByTag.honorInProgress.delete(tag);
      });
    }
    return this.requestsByTag.honorInProgress.get(tag);
  }
}
