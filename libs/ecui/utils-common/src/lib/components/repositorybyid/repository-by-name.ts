import { RepositoryByKey } from './repository-by-key';

export class RepositoryByName<T extends { name: string }> extends RepositoryByKey<T> {
  constructor(connectOnAdd?: (element: T) => void, disconnectOnRemove?: (element: T) => void) {
    super("name", connectOnAdd, disconnectOnRemove);
  }

  public getByName(name: string): T | undefined {
    const found = super.getByKey(name);
    return found;
  }

  public removeByName(name: string): boolean {
    const foundAndRemoved = super.removeByKey(name);
    return foundAndRemoved;
  }
}
