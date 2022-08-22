import * as projects-desktop-betaProjectsActions from './projects.actions';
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
      const action = projects-desktop-betaProjectsActions.loadProjectDistributors(distributors);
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
      const action = projects-desktop-betaProjectsActions.deleteProjectDistributor('1');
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

      const action = projects-desktop-betaProjectsActions.loadBomsSuccess({ boms: bomsResponse });
      const result = reducer(initialState as any, action);

      expect(result.boms.length).toEqual(1);
      expect(result.boms[0]).toEqual({ bomName: 'Test BOM' } as any);
    });
  });

  describe('Selected bom ', () => {
    it('Should set the selected bom to be the bom within the bomSelected action', () => {
      const initialState = {
        selectedBom: undefined,
      };

      const selectedBom = { name: 'selected-bom'} as any;
      const action = projects-desktop-betaProjectsActions.bomSelected(selectedBom);
      const result = reducer(initialState as any, action);

      expect(result.selectedBom).toEqual(selectedBom);
    });
  });

  describe('Bom unloaded ', () => {
    it('Should set the selected bom to be null', () => {
      const initialState = {
        selectedBom: { name: 'selected-bom'} as any,
      };

      const action = projects-desktop-betaProjectsActions.bomUnloaded();
      const result = reducer(initialState as any, action);

      expect(result.selectedBom).toBeNull();
    });
  });
});
