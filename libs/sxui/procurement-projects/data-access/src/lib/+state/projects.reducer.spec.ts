import * as SxuiProjectsActions from './projects.actions';
import { reducer } from './projects.reducer';

describe('Projects Reducer', () => {
  describe('loadProjectMyDistributors ', () => {
    it('Should set myDistributors', () => {
      const initialState = {
        myDistributors: undefined,
      };
      const distributors = [
        { name: 'First Distributor', relationshipId: '1' },
        { name: 'Second Distributor', relationshipId: '2' },
      ] as any[];

      // Act
      const action = SxuiProjectsActions.loadProjectDistributors(distributors);
      const newState = reducer(initialState as any, action);

      // Assert
      expect(newState.myDistributors.length).toEqual(2);
      expect(newState.myDistributors[0]).toEqual({ name: 'First Distributor', relationshipId: '1' } as any);
    });
  });

  describe('projectDistributorDeleted ', () => {
    it('Should delete distribuitor from state', () => {

      const distributors = [
        { name: 'First Distributor', relationshipId:'1' },
        { name: 'Second Distributor', relationshipId:'2'},
      ] as any[];
      const initialState = {
        myDistributors: distributors,
      };
      // Act
      const action = SxuiProjectsActions.deleteProjectDistributor('1');
      const newState = reducer(initialState as any, action);

      // Assert
      expect(newState.myDistributors.length).toEqual(1);
      expect(newState.myDistributors[0]).toEqual({ name: 'Second Distributor', relationshipId:'2' } as any);
    });
  });

  describe('load boms ', () => {
    it('Should  set bomList on loadBomsSuccess', () => {
      const initialState = {
        boms: undefined,
      };
      const bomsResponse = [{ bomName: 'Test BOM' }] as any;

      const action = SxuiProjectsActions.loadBomsSuccess({ boms: bomsResponse });
      const result = reducer(initialState as any, action);

      expect(result.boms.length).toEqual(1);
      expect(result.boms[0]).toEqual({ bomName: 'Test BOM' } as any);
    });
  });

  describe('load bom ', () => {
    it('Should set bom object on loadBomSuccess', () => {
      const initialState = {
        bom: undefined,
      };
      const bomResponse = { name: 'Test BOM' } as any;

      const action = SxuiProjectsActions.loadBomSuccess({ bom: bomResponse });
      const result = reducer(initialState as any, action);

      expect(result.bom).not.toEqual(undefined);
      expect(result.bom.name).toEqual('Test BOM');
    });
  });

  describe('Selected bom ', () => {
    it('Should set the selected bom to be the bom within the bomSelected action', () => {
      const initialState = {
        selectedBom: undefined,
      };

      const selectedBom = { name: 'selected-bom'} as any;
      const action = SxuiProjectsActions.bomSelected(selectedBom);
      const result = reducer(initialState as any, action);

      expect(result.selectedBom).toEqual(selectedBom);
    });
  });

  describe('Bom unloaded ', () => {
    it('Should set the selected bom to be null', () => {
      const initialState = {
        selectedBom: { name: 'selected-bom'} as any,
      };

      const action = SxuiProjectsActions.bomUnloaded();
      const result = reducer(initialState as any, action);

      expect(result.selectedBom).toBeNull();
    });
  });
});
