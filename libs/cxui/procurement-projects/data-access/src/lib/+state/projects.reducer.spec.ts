import * as CxuiProjectsActions from './projects.actions';
import { reducer } from './projects.reducer';

describe('Projects Reducer', () => {
  describe('loadProjectMyDistributors ', () => {
    it('Should set myDistributors', () => {
      const initialState = {
        myDistributors: undefined,
      };
      const distributors = <any>[
        { name: 'First Distributor', relationshipId: '1' },
        { name: 'Second Distributor', relationshipId: '2' },
      ];

      // Act
      const action = CxuiProjectsActions.loadProjectDistributors(distributors);
      const newState = reducer(<any>initialState, action);

      // Assert
      expect(newState.myDistributors.length).toEqual(2);
      expect(newState.myDistributors[0]).toEqual(<any>{ name: 'First Distributor', relationshipId: '1' });
    });
  });

  describe('projectDistributorDeleted ', () => {
    it('Should delete distribuitor from state', () => {

      const distributors = <any>[
        { name: 'First Distributor', relationshipId:'1' },
        { name: 'Second Distributor', relationshipId:'2'},
      ];
      const initialState = {
        myDistributors: distributors,
      };
      // Act
      const action = CxuiProjectsActions.deleteProjectDistributor('1');
      const newState = reducer(<any>initialState, action);

      // Assert
      expect(newState.myDistributors.length).toEqual(1);
      expect(newState.myDistributors[0]).toEqual(<any>{ name: 'Second Distributor', relationshipId:'2' });
    });
  });

  describe('load boms ', () => {
    it('Should  set bomList on loadBomsSuccess', () => {
      const initialState = {
        boms: undefined,
      };
      const bomsResponse = <any>[{ bomName: 'Test BOM' }];

      const action = CxuiProjectsActions.loadBomsSuccess({ boms: bomsResponse });
      const result = reducer(<any>initialState, action);

      expect(result.boms.length).toEqual(1);
      expect(result.boms[0]).toEqual(<any>{ bomName: 'Test BOM' });
    });
  });
});
