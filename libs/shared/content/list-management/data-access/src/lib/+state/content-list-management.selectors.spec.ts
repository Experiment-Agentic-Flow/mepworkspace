import { ContentListTreeItem } from '../models/content-list-tree-item';
import { ContentListManagementPartialState, initialState } from './content-list-management.reducer';
import { contentListManagementQuery } from './content-list-management.selectors';

describe('ContentListManagement Selectors', () => {
  let storeState: ContentListManagementPartialState;

  beforeEach(() => {
    storeState = {
      contentListManagement: { ...initialState },
    };
  });

  it("getCategories should return the 'categories'", () => {
    const expectedItem = ['Electrical'];
    storeState.contentListManagement.categories = expectedItem;

    const result = contentListManagementQuery.getCategories(storeState);

    expect(result).toEqual(expectedItem);
  });

  it("getContentLists should return the 'contentLists'", () => {
    const expectedItem = [
      {
        id: '1234',
        name: 'test1',
      },
      {
        id: '2345',
        name: 'test2',
      },
    ] as ContentListTreeItem[];
    storeState.contentListManagement.contentLists = expectedItem;

    const result = contentListManagementQuery.getContentLists(storeState);

    expect(result).toEqual(expectedItem);
  });
});
