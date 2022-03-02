export class RequestUtils{
  public static requestsByTag = {
    pendingOrBundle: new Map<string, {singlePendingByInput:Map<any,Promise<any>>, pendingBundleRequest:Promise<any[]>, pendingBundleInputs:Set<any>}>(),
    honorMostRecent: new Map<string,{ inProgress:boolean, func:() => Promise<any> }>(),
    honorInProgress: new Map<string, Promise<any>>(),
  };

  public static honorInProgress(tag, func) {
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