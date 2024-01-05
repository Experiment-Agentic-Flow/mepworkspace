import { FittingTreeView } from '../../models/fitting-tree-view-vm';
import { ResultInformation } from '../../models/result-information';
import { FittingTreeViewState } from './fitting-tree-view-reducer';
import * as fromSelectors from './fitting-tree-view-selector';
describe('FittingTreeViewSelectors', () => {
  const state: FittingTreeViewState = {
    updatedTreeViewItem: new FittingTreeView(),
    treeViewResultInformation: [new ResultInformation()],
    treeViewItems: null,
  };
  it('should select the updatedTreeViewItem from the state', () => {
    expect(fromSelectors.selectUpdatedTreeViewItem.projector(state)).toBeTruthy();
  });

  it('should select the treeViewItems from the state', () => {
    const treeViewItems = [new FittingTreeView()];
    state.treeViewItems = treeViewItems;

    expect(fromSelectors.selectTreeViewItems.projector(state)).toEqual(treeViewItems);
  });

  it('should select the updatedTreeViewItem from the state', () => {
    const updatedTreeViewItem = new FittingTreeView();
    state.updatedTreeViewItem = updatedTreeViewItem;

    expect(fromSelectors.selectUpdatedTreeViewItem.projector(state)).toEqual(updatedTreeViewItem);
  });

  it('should select the treeViewResultInformation from the state', () => {
    const treeViewResultInformation = [new ResultInformation()];
    state.treeViewResultInformation = treeViewResultInformation;

    expect(fromSelectors.selectTreeViewResultInformation.projector(state)).toEqual(treeViewResultInformation);
  });
});
