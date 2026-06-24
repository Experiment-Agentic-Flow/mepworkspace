import { RepositoryByKey } from './repository-by-key';

export class RepositoryByCode<T extends { code: string }> extends RepositoryByKey<T> {
  constructor(connectOnAdd?: (element: T) => void, disconnectOnRemove?: (element: T) => void) {
    super('code', connectOnAdd, disconnectOnRemove);
  }

  public getByCode(code: string): T | undefined {
    const found = super.getByKey(code);
    return found;
  }

  public removeByCode(code: string): boolean {
    const foundAndRemoved = super.removeByKey(code);
    return foundAndRemoved;
  }
}
