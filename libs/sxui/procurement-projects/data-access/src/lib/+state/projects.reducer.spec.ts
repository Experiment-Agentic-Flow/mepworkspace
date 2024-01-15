import {
  BomLineResponse,
  BomModel,
  CrossReference,
  ErpProjectResponse,
  OrderLineModel,
  Pricing,
  Product,
  Supplier,
  WorkBreakDown,
  Paginated,
  BatchResponse
} from '@hcworkspace/sxui/procurement-projects/model';
import * as SxuiProjectsActions from './projects.actions';
import { reducer, SxuiProjectsState } from './projects.reducer';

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

  const mockBomLine = {
    id: 'id',
    catalog: 'catalog-1',
    bomId: 'bomId',
    lastUpdatedDate: new Date(),
    orderLines: [
      {
        id: 'orderLine-id',
        isDeleted: false,
        orderId: 'order-id',
        quantity: 1
      } as OrderLineModel
    ] as OrderLineModel[],
    pricing: {
      uomQuantity: 1,
      sourcePrice: 10,
      supplierPrice: 1000,
      unitPrice: 1000
    } as Pricing,
    product: {
      description: 'description',
      manufacturerName: 'manufacturer-name',
      type: 'type',
      size: 'size'
    } as Product,
    quantity: 20,
    references: [
      {
        source: 'source',
        identifier: 'identifier'
      } as CrossReference
    ] as CrossReference[],
    supplier: {
      id: 'supplier-id',
      name: 'supplier-name',
      accountNumber: 'account-number'
    } as Supplier,
    workBreakdown: {
      phase: 'phase',
      costCode: 'costCode'
    } as WorkBreakDown
  } as BomLineResponse

  const mockBomLines = {
    itemCount: 1,
    items: [
      mockBomLine
  ] as BomLineResponse[],
    pageNumber: 1,
    pageSize: 1,
    totalItems: 1,
    totalPages: 1
  } as Paginated<BomLineResponse>;

  const mockBom1 = {
    id: '1',
    name: 'test BOM',
    description: 'Description of the test BOM',
    applicationName: 'MEP',
    createDate: new Date(),
    createdBy: 'John',
    lastUpdatedDate: new Date(),
    projectId: 'id',
    projectName: undefined
  } as BomModel;

  const mockBoms = {
    itemCount: 1,
    items: [
      mockBom1,
  ] as BomModel[],
    pageNumber: 1,
    pageSize: 1,
    totalItems: 1,
    totalPages: 1
  } as Paginated<BomModel>;

  const mockBomLinesBatch = {
    requestCount: 1,
    missingCount: 0,
    itemCount: 1,
    items: [
      {
        identifier: mockBomLine.id,
        item: mockBomLine
      }
    ]
  } as BatchResponse<BomLineResponse>;

  const emptyBoms = {...mockBoms, items: []}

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
    it('Should set bomList on loadBomsSuccess action', () => {
      const initialState = {
        boms: undefined,
        projects: [{ id: 'id', projectName: 'test' }]
      };
      const bomsResponse = mockBoms;
      const action = SxuiProjectsActions.loadBomsSuccess({ boms: bomsResponse });
      const result = reducer(initialState as any, action);

      expect(result.boms.totalItems).toEqual(1);
      expect(result.boms.itemCount).toEqual(1);
      expect(result.boms.totalPages).toEqual(1);
      expect(result.boms.items).toEqual(mockBoms.items);
    });

    it('Should set boms and the projectName for each bom on loadBomsSuccess action', () => {
      const initialState = {
        boms: mockBoms,
        projects: [{ id: 'id', projectName: 'test' }]
      };
      const bomsResponse = mockBoms;
      const action = SxuiProjectsActions.loadBomsSuccess({ boms: bomsResponse });
      const result = reducer(initialState as any, action);

      expect(result.boms.totalItems).toEqual(1);
      expect(result.boms.itemCount).toEqual(1);
      expect(result.boms.totalPages).toEqual(1);
      expect(result.boms.items).toContain(mockBoms.items[0]);
    });

    it('should assign empty list of boms when loadBoms return undefined', () => {
      const initialState = {
        boms: undefined,
        projects: [{ id: 'id', projectName: 'test' }]
      };

      const action = SxuiProjectsActions.loadBomsSuccess({ boms: undefined });
      const result = reducer(initialState as any, action);

      expect(result.boms).toBeTruthy();
      expect(result.boms.items).toEqual([]);
    });
  });

  describe('Refresh Boms', () => {
    it('should clear list of boms when refresh action was called', () => {
      const action = SxuiProjectsActions.refreshBoms();

      const result = reducer(
        <SxuiProjectsState>{
          boms: mockBoms,
        },
        action
      );

      expect(result.boms).toEqual(undefined);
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

  describe('Selected bom lines ', () => {
    it('should set selectedBomLines object on selectedBomLines acction', () => {
      const initialState = {
        selectedBom: undefined,
      };

      const selectedBomLines = ['id-1', 'id-2'] as string[];
      const action = SxuiProjectsActions.selectedBomLines({ selectedBomLines: selectedBomLines });
      const result = reducer(initialState as any, action);

      expect(result.selectedBomLines).toEqual(selectedBomLines);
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
      const bomsResponse = mockBoms;
      const selectedBom = mockBom1;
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

      expect(result.boms.items.length).toEqual(bomsResponse.items.length);
      expect(result.boms.items[0].name).toEqual(bomsResponse.items[0].name);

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

  describe('load bomLines', () => {
    it('should clear the bomLines object on loadBomLines action', () => {
      const action = SxuiProjectsActions.loadBomLines({ bomId: 'bomId', pageNumber: 1, pageSize: 1 });

      const result = reducer(
        <SxuiProjectsState>{
          bomLines: mockBomLines
        },
        action
      );

      expect(result.bomLines).toEqual(undefined);
    });

    it('Should set loadBomLines on loadBomLinesSuccess acction', () => {
      const initialState = {
        bomLines: undefined,
      };

      const action = SxuiProjectsActions.loadBomLinesSuccess({ bomLines: mockBomLines });
      const result = reducer(initialState as any, action);

      expect(result.bomLines.items.length).toEqual(1);
      expect(result.bomLines.itemCount).toEqual(1);
      expect(result.bomLines.pageNumber).toEqual(1);
      expect(result.bomLines.pageSize).toEqual(1);
      expect(result.bomLines.totalItems).toEqual(1);
      expect(result.bomLines.totalPages).toEqual(1);

      expect(result.bomLines).toEqual(mockBomLines);
      expect(result.bomLines.items).toEqual(mockBomLines.items);
    });
  });

  describe('load bomLines batch', () => {
    it('should not update the existing bomLines from state if were not returned by loadBomLinesBatchSuccess action', () => {
      const initialState = {
        bomLines: {
          itemCount: 1,
          items: [
            {
              id: 'id-1',
              catalog: '123',
              quantity: 1
            } as BomLineResponse
        ] as BomLineResponse[],
          pageNumber: 1,
          pageSize: 1,
          totalItems: 1,
          totalPages: 1
        } as Paginated<BomLineResponse>
      };

      const action = SxuiProjectsActions.loadBomLinesBatchSuccess({ batchResponse: mockBomLinesBatch });
      const result = reducer(initialState as any, action);

      expect(result.bomLines.items.length).toEqual(1);
      expect(result.bomLines.itemCount).toEqual(1);
      expect(result.bomLines.pageNumber).toEqual(1);
      expect(result.bomLines.pageSize).toEqual(1);
      expect(result.bomLines.totalItems).toEqual(1);
      expect(result.bomLines.totalPages).toEqual(1);
      expect(result.bomLines.items).toEqual(initialState.bomLines.items);
    });

    it('should update the existing bomLines from state on loadBomLinesBatchSuccess action', () => {
      const initialState = {
        bomLines: {
          itemCount: 1,
          items: [
            {
              id: 'id',
              catalog: '123',
              quantity: 1
            } as BomLineResponse
        ] as BomLineResponse[],
          pageNumber: 1,
          pageSize: 1,
          totalItems: 1,
          totalPages: 1
        } as Paginated<BomLineResponse>
      };

      const action = SxuiProjectsActions.loadBomLinesBatchSuccess({ batchResponse: mockBomLinesBatch });
      const result = reducer(initialState as any, action);

      expect(result.bomLines.items[0].id).toEqual('id');
      expect(result.bomLines.items[0].catalog).toEqual('catalog-1');
      expect(result.bomLines.items[0].quantity).toEqual(20);
    });
  });

  describe('delete bom lines', () => {
    const bomLineIds = ['id'];

    it('should delete bom lines by bom line id', () => {
      const action = SxuiProjectsActions.deleteBomLinesSuccess({ bomLineIds });

      const result = reducer(
        <SxuiProjectsState>{
          bomLines: mockBomLines
        },
        action
      );
      expect(result.bomLines.items).toEqual([]);
    });
  });

  describe('Search Opened from BOM', () => {
    it('Should set the searchOpenedFromBomPage flag when the action was triggered', () => {
      const initialState = {
        searchOpenedFromBomPage: false,
      };

      const action = SxuiProjectsActions.searchOpenedFromBomPage({ searchOpenedFromBomPage: true });
      const result = reducer(initialState as any, action);

      expect(result.searchOpenedFromBomPage).toEqual(true);
    });
  });

  describe('Bom Import Pressed', () => {
    it('Should set the bomImportPressed flag when the action was triggered', () => {
      const initialState = {
        bomImportPressed: false
      };

      const action = SxuiProjectsActions.bomImportPressed({ bomImportPressed: true });
      const result = reducer(initialState as any, action);

      expect(result.bomImportPressed).toEqual(true);
  });
});

  describe('delete bom', () => {
    const bomId = '1'

    it('should return bom list without deleted BOM item', () => {
      const action = SxuiProjectsActions.deleteBomSuccess( {bomId});

      const result = reducer(
        <SxuiProjectsState>{
          boms: mockBoms
        },
        action
      );
      expect(result.boms).toEqual(emptyBoms);
    });
  });
});
