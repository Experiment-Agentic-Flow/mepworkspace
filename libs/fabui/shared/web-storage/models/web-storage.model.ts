export enum WebStorageBehavior {
  Session = 'SESSION',
  Local = 'LOCAL',
  Hybrid = 'HYBRID',
}

/**
 * T is a phantom type used solely to carry the value type through to
 * get<T>() and set<T>() — it has no runtime representation.
 */
export interface WebStorageContext<T> {
  key: string;
  behavior: WebStorageBehavior;
  includeTenant?: boolean;
  includeUser?: boolean;
}
