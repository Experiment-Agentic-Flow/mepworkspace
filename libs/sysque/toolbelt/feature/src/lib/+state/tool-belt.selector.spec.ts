import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as toolbeltReducer from './tool-belt.reducer';
import { selectCategories, selectAddFittingMode, selectElectricalToolBeltState, selectHangerSpecifications, selectHideGetMoreCurateSearchResult, selectManageMode,
  selectSysquePopup, selectSystemInfo, selectToolBeltItems, selectFittings, selectDockableProjectList, selectDockableWireSpecList, selectProcessFittStatus,
  selectDockablePanelList, selectSystemType, selectDockableCircuitList, selectDockableVariables, selectHangerNeeded, selectIsClearance, selectOnlyFitting,
  selectInvalidShortcut, selectConfigurationLocation, getProjectList,
} from './tool-belt.selector';
import { toolGroupsData } from '../../../../data-access/src/lib/domain/data/tool-items.data';
import { ConfigurationLocationReturnCodes } from '../models/configuration-location-return-codes';
import { FittingTreeView } from '../models/fitting-tree-view-vm';
import { BooleanObject } from '../models/boolean-object';
import { ElectricalSettingsReturnCodes } from '../models/electrical-settings-return-codes';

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
            treeViewItems: [{ name: 'test', children: [{ name: 'test1', children: [] }] }],
            updatedTreeViewItem: new FittingTreeView(),
            projectList: [],
            wireFillList: [],
            varList: [],
            processStatus: { value: false } as BooleanObject,
            isCableTaryType: { value: false } as BooleanObject,
            dockablePanelList: [],
            circuitList: [],
            dockVariables: [false, false],
            isHangerUpdated: { value: false } as BooleanObject,
            isClearanceUpdated: { value: false } as BooleanObject,
            updatedIsOnlyFitting: { value: false } as BooleanObject,
            updated: { value: false } as BooleanObject,
            invalidShortcus: ElectricalSettingsReturnCodes.Success,
            configurationLocation: '',
            projects: [],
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

  it('should select the getProjectList', () => {
    const result = getProjectList.projector(state);
    
    expect(result).toEqual([]);
  });

  it('should select the selectHangerSpecifications', () => {
    const result = selectHangerSpecifications.projector(state);
    expect(result).toEqual([]);
  });

  it('should select the selectSysquePopup', () => {
    const result = selectSysquePopup.projector(state);
    expect(result).toEqual(undefined);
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
  it('should select the dockableProjectList', () => {
    const result = selectDockableProjectList.projector(state);
    expect(result).toEqual(state.projectList);
  });

  it('should select the dockableWireSpecList', () => {
    const result = selectDockableWireSpecList.projector(state);
    expect(result).toEqual(state.wireFillList);
  });

  it('should select the processFittStatus', () => {
    const result = selectProcessFittStatus.projector(state);
    expect(result).toEqual(state.processStatus);
  });

  it('should select the dockablePanelList', () => {
    const result = selectDockablePanelList.projector(state);
    expect(result).toEqual(state.dockablePanelList);
  });

  it('should select the systemType', () => {
    const result = selectSystemType.projector(state);
    expect(result).toEqual(state.isCableTaryType);
  });

  it('should select the dockableCircuitList', () => {
    const result = selectDockableCircuitList.projector(state);
    expect(result).toEqual(state.circuitList);
  });

  it('should select the dockableVariables', () => {
    const result = selectDockableVariables.projector(state);
    expect(result).toEqual(state.dockVariables);
  });

  it('should select the hangerNeeded', () => {
    const result = selectHangerNeeded.projector(state);
    expect(result).toEqual(state.isHangerUpdated);
  });

  it('should select the isClearance', () => {
    const result = selectIsClearance.projector(state);
    expect(result).toEqual(state.isClearanceUpdated);
  });

  it('should select the onlyFitting', () => {
    const result = selectOnlyFitting.projector(state);
    expect(result).toEqual(state.updated);
  });

  it('should select the invalid shortcut', () => {
    const result = selectInvalidShortcut.projector(state);
    expect(result).toEqual(state.invalidShortcut);
  });

  it('should select the configuration location', () => {
    const result = selectConfigurationLocation.projector(state);
    expect(result).toEqual(state.configurationLocation);
  });
});
