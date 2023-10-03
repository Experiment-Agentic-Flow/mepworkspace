import { ContentList, ListItem } from '@hcworkspace/shared/content/list-management/model';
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
        description: 'test1',
      },
      {
        id: '2345',
        description: 'test2',
      },
    ] as ContentList[];
    storeState.contentListManagement.contentLists = expectedItem;

    const result = contentListManagementQuery.getContentLists(storeState);

    expect(result).toEqual(expectedItem);
  });

  it("getSelectedContentList should return the 'selectedContentList", () => {
    const expectedItem = {
      id: '1234',
      description: 'test1',
    } as ContentList;
    storeState.contentListManagement.selectedContentList = expectedItem;

    const result = contentListManagementQuery.getSelectedContentList(storeState);

    expect(result).toEqual(expectedItem);
  });

  it("getContentListLoadedStatus should return the 'contentListLoadedStatus", () => {
    storeState.contentListManagement.contentListsLoaded = true;

    const result = contentListManagementQuery.getContentListLoadedStatus(storeState);

    expect(result).toBeTruthy();
  });

  it("getItems should return the 'items'", () => {
    const expectedItems = [
      {
        id: '1',
      },
    ] as ListItem[];
    storeState.contentListManagement.items = expectedItems;

    const result = contentListManagementQuery.getItems(storeState);

    expect(result).toEqual(expectedItems);
  });

  it("getItemsLoadedStatus should return the 'itemsLoadedStatus", () => {
    storeState.contentListManagement.itemsLoaded = true;

    const result = contentListManagementQuery.getItemsLoadedStatus(storeState);

    expect(result).toBeTruthy();
  });
});
