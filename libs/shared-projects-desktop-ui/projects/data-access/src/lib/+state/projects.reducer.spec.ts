import * as SharedProjectsDesktopUiProjectsActions from './projects.actions';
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
      const action = SharedProjectsDesktopUiProjectsActions.loadProjectDistributors(distributors);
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
      const action = SharedProjectsDesktopUiProjectsActions.deleteProjectDistributor('1');
      const newState = reducer(initialState as any, action);

      // Assert
      expect(newState.myDistributors.length).toEqual(1);
      expect(newState.myDistributors[0]).toEqual({ name: 'Second Distributor', relationshipId:'2' } as any);
    });
  });
});
