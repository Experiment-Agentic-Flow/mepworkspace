import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as toolbeltReducer from './tool-belt.reducer';
import {
  selectCategories,
  selectAddFittingMode,
  selectCurateSearchResult,
  selectElectricalToolBeltState,
  selectHangerSpecifications,
  selectHideGetMoreCurateSearchResult,
  selectManageMode,
  selectShowAddFittingResultPanel,
  selectSysquePopup,
  selectSystemInfo,
  selectToolBeltItems,
  selectFittings,
  selectFolderPath,
  selectTreeViewItems,
  selectUpdatedTreeViewItem
} from './tool-belt.selector';
import { toolGroupsData } from '../../../../data-access/src/lib/domain/data/tool-items.data';
import { ConfigurationLocationReturnCodes } from '../models/configuration-location-return-codes';
import { FittingTreeView } from '../models/fitting-tree-view-vm';

describe('toolbelt Selectors', () => {
  let store: MockStore<toolbeltReducer.ToolBeltState>;
  let state: toolbeltReducer.ToolBeltState;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        provideMockStore({
          initialState: {
            accordionGroups: toolGroupsData,
            systemInfo: [],
            hangerSpecifications: [],
            sysquePopup: undefined,
            addFittingMode: false,
            manageMode: false,
            showAddFittingResultPanel: false,
            curateSearchResult: [],
            lastCurateSearchResult: {},
            curateSearchLastIndex: 0,
            hideGetMoreCurateSearchResult: false,
            folderPath: '',
            statusCode: ConfigurationLocationReturnCodes.Success,
            treeViewItems:[
              {name:"test",children:[{name:"test1",children:[]}]}
            ],
            updatedTreeViewItem: new FittingTreeView(),
          },
        }),
      ],
    });

    store = TestBed.inject(MockStore);
    store.select((state: any) => state).subscribe((s) => (state = s));
  });

  it('should select the electrical toolbelt state', () => {
    const result = selectElectricalToolBeltState.projector(state);
    expect(result).toEqual(state);
  });

  it('should select the electrical toolbelt items', () => {
    const result = selectToolBeltItems.projector(state);
    expect(result).toEqual(toolGroupsData.filter((s) => s.apps.includes('Electrical')));
  });

  it('should select the system definition', () => {
    const result = selectSystemInfo.projector(state);
    expect(result).toEqual([]);
  });

  it('should select the selectHangerSpecifications', () => {
    const result = selectHangerSpecifications.projector(state);
    expect(result).toEqual([]);
  });

  it('should select the folder path and status code', () => {
    const result = selectFolderPath.projector(state);
    expect(result.folderPath).toEqual('');
    expect(result.statusCode).toEqual(ConfigurationLocationReturnCodes.Success);
  });

  it('should select the selectSysquePopup', () => {
    const result = selectSysquePopup.projector(state);
    expect(result).toEqual(undefined);
  });

  it('should select the state of showFittingResultPanel', () => {
    const result = selectShowAddFittingResultPanel.projector(state);
    expect(result).toEqual(false);
  });

  it('should select the addFittingMode state', () => {
    const result = selectAddFittingMode.projector(state);
    expect(result).toEqual(false);
  });

  it('should select the manageMode state', () => {
    const result = selectManageMode.projector(state);
    expect(result).toEqual(false);
  });

  it('should select the HideGetMoreCurateSearchResult state', () => {
    const result = selectHideGetMoreCurateSearchResult.projector(state);
    expect(result).toEqual(false);
  });

  it('should select the CurateSearchResult state', () => {
    const result = selectCurateSearchResult.projector(state);
    expect(result).toEqual([]);
  });

  it('should select the categories', () => {
    const result = selectCategories.projector(state);
    expect(result).toEqual(undefined);
  });

  it('should select the root path', () => {
    const result = selectCategories.projector(state);
    expect(result).toEqual(undefined);
  });

  it('should update the root path', () => {
    const result = selectCategories.projector(state);
    expect(result).toEqual(undefined);
  });

  it('should select the fittings', () => {
    const result = selectFittings.projector(state);
    expect(result).toEqual(undefined);
  });

  it('should select the tool belt state', () => {
    const result = selectTreeViewItems.projector(state);
    expect(result).toEqual(state.treeViewItems);
  });

  it('should select the expanded nodes', () => {
    const result = selectUpdatedTreeViewItem.projector(state);
    expect(result).toEqual(state.updatedTreeViewItem);
  });

  it('should select the tree view result information', () => {
    const result = selectTreeViewItems.projector(state);
    expect(result).toEqual(state.treeViewItems);
  });
});
