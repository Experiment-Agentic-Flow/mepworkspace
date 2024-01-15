import { FittingTreeView } from '../../models/fitting-tree-view-vm';
import { GetResultInformationFromTreeViewFolderSuccess, GetTreeViewRootDirectorySucces, UpdateTreeViewNodeOnExpansionChangedSuccess } from './fitting-tree-view-actions';
import { FittingTreeViewReducer, initialFittingTreeViewState } from './fitting-tree-view-reducer';

describe('FittingTreeViewReducer', () => {
  it('should have an initial state', () => {
    expect(initialFittingTreeViewState).toEqual({
      treeViewItems: [],
      updatedTreeViewItem: {},
      treeViewResultInformation:  [],
    
    });
  });

  it('should update updatedTreeViewItem on UpdateTreeViewNodeOnExpansionChangedSuccess action', () => {
    const updatedTreeViewItem =new FittingTreeView;
    const action = UpdateTreeViewNodeOnExpansionChangedSuccess({ updatedTreeViewItem });
    const state = FittingTreeViewReducer(initialFittingTreeViewState, action);

    expect(state).toEqual({
      ...initialFittingTreeViewState,
      updatedTreeViewItem,
    });
  });

  it('should update treeViewResultInformation on GetResultInformationFromTreeViewFolderSuccess action', () => {
    const resultInformation = [];
    const action = GetResultInformationFromTreeViewFolderSuccess({ resultInformation });
    const state = FittingTreeViewReducer(initialFittingTreeViewState, action);

    expect(state).toEqual({
      ...initialFittingTreeViewState,
      treeViewResultInformation: resultInformation,
    });
  });

  it('should update treeViewItems on GetTreeViewRootDirectorySucces action', () => {
    const response = { };
    const action = GetTreeViewRootDirectorySucces({ response });
    const state = FittingTreeViewReducer(initialFittingTreeViewState, action);

    expect(state).toEqual({
      ...initialFittingTreeViewState,
      treeViewItems: response,
    });
  });

});