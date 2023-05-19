import { ErpProjectResponse } from '@hcworkspace/sxui/procurement-projects/model';
import * as SxuiProjectsActions from './projects.actions';
import { SxuiProjectsState, reducer } from './projects.reducer';
import { Paginated } from '@hcworkspace/sxui/orders/model';

describe('Projects Reducer', () => {

  const mockErpProjectsResponse = {
    itemCount: 2,
    items: [
      {
        id: 'erpProjectId-1',
        name: 'erpProjectName-1',
        erpJobCode: 'erpProjectCode-1'
      },
      {
        id: 'erpProjectId-2',
        name: 'erpProjectName-2',
        erpJobCode: 'erpProjectCode-2'
      }
  ] as ErpProjectResponse[],
    pageNumber: 1,
    pageSize: 2,
    totalItems: 2,
    totalPages: 1
  } as Paginated<ErpProjectResponse>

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

  describe('load erpRegistrations', () => {
    it('should set state on loaderpRegistrationsSuccess', () => {
      const bomsResponse = [{ bomName: 'Test BOM' }] as any;
      const selectedBom = { name: 'selected-bom'} as any;
      const distributorsResponse = [
        { name: 'First Distributor', relationshipId: '1' },
        { name: 'Second Distributor', relationshipId: '2' },
      ] as any[];

      const initialState = {
        boms: bomsResponse,
        selectedBom: selectedBom,
        myDistributors: distributorsResponse
      };

      const action = SxuiProjectsActions.loadErpRegistrationsSuccess();
      const result = reducer(initialState as any, action);

      expect(result.boms.length).toEqual(bomsResponse.length);
      expect(result.boms[0]).toEqual({ bomName: bomsResponse[0].bomName } as any);

      expect(result.selectedBom).toEqual(selectedBom);

      expect(result.myDistributors.length).toEqual(distributorsResponse.length);
      expect(result.myDistributors[1]).toEqual({ name: distributorsResponse[1].name, relationshipId:distributorsResponse[1].relationshipId } as any);
    });
  });

  describe('load erpProjects', () => {
    it('should clear the erpProjects object on loadErpProjects action', () => {
      const action = SxuiProjectsActions.loadErpProjects({ pageNumber: 1, pageSize: 1 });

      const result = reducer(
        <SxuiProjectsState>{
          erpProjects: mockErpProjectsResponse,
        },
        action
      );

      expect(result.erpProjects).toEqual(undefined);
    });

    it('Should set erpProjects on loadErpProjectsSuccess acction', () => {
      const initialState = {
        erpProjects: undefined,
      };

      const action = SxuiProjectsActions.loadErpProjectsSuccess({ erpProjects: mockErpProjectsResponse });
      const result = reducer(initialState as any, action);

      expect(result.erpProjects.items.length).toEqual(2);
      expect(result.erpProjects.itemCount).toEqual(2);
      expect(result.erpProjects.pageNumber).toEqual(1);
      expect(result.erpProjects.pageSize).toEqual(2);
      expect(result.erpProjects.totalItems).toEqual(2);
      expect(result.erpProjects.totalPages).toEqual(1);

      expect(result.erpProjects).toEqual(mockErpProjectsResponse);
      expect(result.erpProjects.items).toEqual(mockErpProjectsResponse.items);
    });
  });
});
