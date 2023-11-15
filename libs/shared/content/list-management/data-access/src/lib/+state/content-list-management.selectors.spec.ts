import { ContentList, ContentListItem } from '@hcworkspace/shared/content/list-management/model';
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

  it("getLists should return the 'lists'", () => {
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
    storeState.contentListManagement.lists = expectedItem;

    const result = contentListManagementQuery.getLists(storeState);

    expect(result).toEqual(expectedItem);
  });

  it("getSelectedList should return the 'selectedList", () => {
    const expectedItem = {
      id: '1234',
      description: 'test1',
    } as ContentList;
    storeState.contentListManagement.selectedList = expectedItem;

    const result = contentListManagementQuery.getSelectedList(storeState);

    expect(result).toEqual(expectedItem);
  });

  it("getListsLoadedStatus should return the 'ListsLoadedStatus", () => {
    storeState.contentListManagement.listsLoaded = true;

    const result = contentListManagementQuery.getListsLoadedStatus(storeState);

    expect(result).toBeTruthy();
  });

  it("getItems should return the 'items'", () => {
    const expectedItems = [
      {
        id: '1',
      },
    ] as ContentListItem[];
    storeState.contentListManagement.items = expectedItems;

    const result = contentListManagementQuery.getItems(storeState);

    expect(result).toEqual(expectedItems);
  });

  it("getItemsLoadedStatus should return the 'itemsLoadedStatus", () => {
    storeState.contentListManagement.itemsLoaded = true;

    const result = contentListManagementQuery.getItemsLoadedStatus(storeState);

    expect(result).toBeTruthy();
  });

  it("getIsSpinnerVisible should return the 'isSpinnerVisible", () => {
    storeState.contentListManagement.isSpinnerVisible = true;

    const result = contentListManagementQuery.getIsSpinnerVisible(storeState);

    expect(result).toBeTruthy();
  });
});
