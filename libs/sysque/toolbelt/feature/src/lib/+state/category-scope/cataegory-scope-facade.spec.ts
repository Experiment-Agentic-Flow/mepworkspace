import { BehaviorSubject } from 'rxjs';
import { CategoryScopeFacade } from './category-scope-facade';

describe('CategoryScopeFacade', () => {
  let facade: CategoryScopeFacade;
  let localStorageServiceMock: any;

  beforeEach(() => {
    localStorageServiceMock = {
      localStorageUpdate$: new BehaviorSubject<string>('test'),
    };
    facade = new CategoryScopeFacade(localStorageServiceMock);
  });

  it('should return the localStorageUpdate$ BehaviorSubject', () => {
    const result = facade.getLocalStorageUpdate();
    expect(result).toBe(localStorageServiceMock.localStorageUpdate$);
  });
});