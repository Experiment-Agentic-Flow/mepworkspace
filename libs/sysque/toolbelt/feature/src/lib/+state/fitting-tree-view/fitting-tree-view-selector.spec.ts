import { initialFittingTreeViewState } from "./fitting-tree-view-reducer";
import { selectTreeViewItems, selectTreeViewResultInformation, selectUpdatedTreeViewItem } from "./fitting-tree-view-selector";

describe('FittingTreeViewSelectors', () => {
    describe('selectUpdatedTreeViewItem', () => {
      it('should select the updatedTreeViewItem from the state', () => {
        const state =initialFittingTreeViewState
        state.updatedTreeViewItem = null;
        state.treeViewResultInformation=[];
        state.treeViewItems=[];
        state.updatedTreeViewItem = null;    
  
        expect(selectUpdatedTreeViewItem.projector(state)).toEqual(null);
      });
    });
  
    describe('selectTreeViewItems', () => {
      it('should select the treeViewItems from the state', () => {
        const state ={
        updatedTreeViewItem :null,
        treeViewResultInformation:[],
        treeViewItems:null,
        }
  
        expect(selectTreeViewItems.projector(state.treeViewItems)).toEqual(null);
      });
    });
  
    describe('selectTreeViewResultInformation', () => {
      it('should select the treeViewResultInformation from the state', () => {
        const state = {        
            updatedTreeViewItem: null,
            treeViewResultInformation:null,
            treeViewItems:[],
        }
        expect(selectTreeViewResultInformation.projector(state.treeViewResultInformation)).toEqual(null);
      });
    });
  });