export abstract class StateService {
  abstract cacheSymbolPoints(symbolPointIds: string[]): Promise<any>;
}
