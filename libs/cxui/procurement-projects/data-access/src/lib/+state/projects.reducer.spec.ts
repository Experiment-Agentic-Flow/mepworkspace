import { reducer } from './projects.reducer';
import * as CxuiProjectsActions from './projects.actions';

describe('Projects Reducer', () => {
  describe('loadProjectMyDistributors ', () => {
    it('Should  set myDistributors', () => {
      const initialState = {
        myDistributors: undefined,
      };
      const distributors = <any>[
        { name: 'First Distributor', distributorId: '1' },
        { name: 'Second Distributor', distributorId: '2' },
      ];

      // Act
      const action = CxuiProjectsActions.loadProjectDistributors(distributors);
      const newState = reducer(<any>initialState, action);

      // Assert
      expect(newState.myDistributors.length).toEqual(2);
      expect(newState.myDistributors[0]).toEqual(<any>{ name: 'First Distributor', distributorId: '1' });
    });
  });
});
