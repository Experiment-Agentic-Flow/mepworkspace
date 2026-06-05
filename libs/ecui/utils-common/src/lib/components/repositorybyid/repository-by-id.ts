import { RepositoryByKey } from './repository-by-key';

export class RepositoryById<T extends { id: string }> extends RepositoryByKey<T> {
  constructor(connectOnAdd?: (element: T) => void, disconnectOnRemove?: (element: T) => void) {
    super('id', connectOnAdd, disconnectOnRemove);
  }

  public getById(id: string): T | undefined {
    const found = super.getByKey(id);
    return found;
  }

  public removeById(id: string): boolean {
    const foundAndRemoved = super.removeByKey(id);
    return foundAndRemoved;
  }
}
