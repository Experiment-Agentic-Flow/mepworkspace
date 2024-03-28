import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { ContentListManagementPartialState, initialState } from './content-list-management.reducer';
import { ContentListQuery } from './content-list-management.selectors';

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

    const result = ContentListQuery.getCategories(storeState);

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

    const result = ContentListQuery.getLists(storeState);

    expect(result).toEqual(expectedItem);
  });

  it("getSelectedList should return the 'selectedList", () => {
    const expectedItem = {
      id: '1234',
      description: 'test1',
    } as ContentList;
    storeState.contentListManagement.selectedList = expectedItem;

    const result = ContentListQuery.getSelectedList(storeState);

    expect(result).toEqual(expectedItem);
  });

  it("getExpandedListIds should return the 'expandedListIds", () => {
    const expandedListIds = ['1234', '1235'];
    storeState.contentListManagement.expandedListIds = expandedListIds;

    const result = ContentListQuery.getExpandedListIds(storeState);

    expect(result).toEqual(expandedListIds);
  });

  it("getListsLoadedStatus should return the 'ListsLoadedStatus", () => {
    storeState.contentListManagement.listsLoaded = true;

    const result = ContentListQuery.getListsLoadedStatus(storeState);

    expect(result).toBeTruthy();
  });

  it("getIsSpinnerVisible should return the 'isSpinnerVisible", () => {
    storeState.contentListManagement.isSpinnerVisible = true;

    const result = ContentListQuery.getIsSpinnerVisible(storeState);

    expect(result).toBeTruthy();
  });

  it("getIsAddItemSpinnerVisible should return the 'isAddItemSpinnerVisible", () => {
    storeState.contentListManagement.isAddItemSpinnerVisible = true;

    const result = ContentListQuery.getIsAddItemSpinnerVisible(storeState);

    expect(result).toBeTruthy();
  });

  it("getContentListTreeStatesByCategory should return the 'contentListTreeStatesByCategory", () => {
    const contentListTreeStatesByCategory = { Electrical: { selectedListId: '1234', expandedListIds: ['4567', '5678'] } };
    storeState.contentListManagement.contentListTreeStatesByCategory = contentListTreeStatesByCategory;

    const result = ContentListQuery.getContentListTreeStatesByCategory(storeState);

    expect(result).toEqual(contentListTreeStatesByCategory);
  });
});
