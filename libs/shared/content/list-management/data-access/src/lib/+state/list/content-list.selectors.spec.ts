import { cloneDeep } from 'lodash';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import {
  CONTENT_LIST_MANAGEMENT_FEATURE_KEY,
  ContentListManagementPartialState,
} from '../content-list-management.reducer';
import { ContentListState, initialState } from './content-list.reducer';
import * as ContentListSelectors from './content-list.selectors';

describe('ContentList Selectors', () => {
  let storeState: ContentListManagementPartialState;
  let contentListState: ContentListState;

  beforeEach(() => {
    contentListState = cloneDeep(initialState);
    storeState = {
      [CONTENT_LIST_MANAGEMENT_FEATURE_KEY]: {
        list: contentListState,
      } as any,
    };
  });

  it("getCategories should return the 'categories'", () => {
    const expectedItem = ['Electrical'];
    contentListState.categories = expectedItem;

    const result = ContentListSelectors.getCategories(storeState);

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
    contentListState.lists = expectedItem;

    const result = ContentListSelectors.getLists(storeState);

    expect(result).toEqual(expectedItem);
  });

  it("getSelectedList should return the 'selectedList", () => {
    const expectedItem = {
      id: '1234',
      description: 'test1',
    } as ContentList;
    contentListState.selectedList = expectedItem;

    const result = ContentListSelectors.getSelectedList(storeState);

    expect(result).toEqual(expectedItem);
  });

  it("getExpandedListIds should return the 'expandedListIds", () => {
    const expandedListIds = ['1234', '1235'];
    contentListState.expandedListIds = expandedListIds;

    const result = ContentListSelectors.getExpandedListIds(storeState);

    expect(result).toEqual(expandedListIds);
  });

  it("getListsLoadedStatus should return the 'ListsLoadedStatus", () => {
    contentListState.listsLoaded = true;

    const result = ContentListSelectors.getListsLoadedStatus(storeState);

    expect(result).toBeTruthy();
  });

  it("getIsSpinnerVisible should return the 'isSpinnerVisible", () => {
    contentListState.isSpinnerVisible = true;

    const result = ContentListSelectors.getIsSpinnerVisible(storeState);

    expect(result).toBeTruthy();
  });

  it("getContentListTreeStatesByCategory should return the 'contentListTreeStatesByCategory", () => {
    const contentListTreeStatesByCategory = {
      Electrical: { selectedListId: '1234', expandedListIds: ['4567', '5678'] },
    };
    contentListState.contentListTreeStatesByCategory = contentListTreeStatesByCategory;

    const result = ContentListSelectors.getContentListTreeStatesByCategory(storeState);

    expect(result).toEqual(contentListTreeStatesByCategory);
  });

  it("getEntityId should return the 'entityId", () => {
    const entityId = 'entity123';
    contentListState.entityId = entityId;

    const result = ContentListSelectors.getEntityId(storeState);

    expect(result).toEqual(entityId);
  });
});
