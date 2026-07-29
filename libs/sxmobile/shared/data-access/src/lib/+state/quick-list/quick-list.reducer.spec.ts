import { initialState, quickListReducer, SxmobileQuickListState } from './quick-list.reducer';
import { Action } from '@ngrx/store';
import * as QuickListActions from './quick-list.actions';
import { CUSTOM_ITEM, MOCK_PURCHASE_LIST_ITEMS, QuantityUom } from '@hcworkspace/sxmobile/shared/model';

describe('Quick List Reducer', () => {
  const mockProductItem = MOCK_PURCHASE_LIST_ITEMS[0];

  it('should return the initial state', () => {
    const action = {} as Action;
    const result = quickListReducer(
      {
        quickLists: {},
        activeQuickList: null,
      },
      action
    );

    expect(result).toStrictEqual(initialState);
  });

  describe('updateQuickListState', () => {
    const mockRestoredState = {
      ...initialState,
      activeQuickList: 'test',
    };
    it('should update the state with the restored state', () => {
      const action = QuickListActions.updateQuickListState({
        restoredState: mockRestoredState,
      });
      const newState = quickListReducer(initialState, action);
      expect(newState).toEqual({
        ...initialState,
        ...mockRestoredState,
      });
    });

    it('should correctly override only the parts of state provided in the restored state', () => {
      const mockedQuickLists = {
        name: 'QuickList',
      };
      const action = QuickListActions.updateQuickListState({
        restoredState: {
          ...initialState,
          quickLists: mockedQuickLists,
        },
      });
      const newState = quickListReducer(initialState, action);
      expect(newState.quickLists).toEqual(mockedQuickLists);
    });

    it('should not modify state if restoredState is empty', () => {
      const action = QuickListActions.updateQuickListState({
        restoredState: {
          ...initialState,
        },
      });
      const newState = quickListReducer(initialState, action);
      expect(newState).toEqual(initialState);
    });
  });

  describe('Projects Reducer - QuickList Actions', () => {
    const mockProjectId = '1';
    const mockActiveQuickList = '1';
    const mockProductItem = { id: 'p1', name: 'Product 1' };

    describe('addToQuickList', () => {
      it('should set active quick list', () => {
        const action = QuickListActions.setActiveQuickList({
          activeQuickList: mockActiveQuickList,
        });
        const result = quickListReducer(initialState, action);
        expect(result.activeQuickList).toEqual(mockActiveQuickList);
      });
    });

    describe('resetActiveQuickList', () => {
      it('should reset active quick list', () => {
        const action = QuickListActions.resetActiveQuickList();
        const result = quickListReducer(initialState, action);
        expect(result.activeQuickList).toBeNull();
      });
    });

    describe('addToQuickList', () => {
      it('should add a product to the quick list with default quantity and quantityUom', () => {
        const action = QuickListActions.addToQuickList({
          projectId: mockProjectId,
          productItem: mockProductItem,
        });

        const result = quickListReducer(initialState, action);
        const expectedQuickList = {
          [mockProjectId]: {
            items: [{ ...mockProductItem, quantity: 1, quantityUom: QuantityUom.EA }],
          },
        };

        expect(result.quickLists).toEqual(expectedQuickList);
      });

      it('should add a product to the quick list with productItem quantity and quantityUom', () => {
        const action = QuickListActions.addToQuickList({
          projectId: mockProjectId,
          productItem: {
            ...mockProductItem,
            quantity: 500,
            quantityUom: QuantityUom.FT,
          },
        });

        const result = quickListReducer(initialState, action);
        const expectedQuickList = {
          [mockProjectId]: {
            items: [{ ...mockProductItem, quantity: 500, quantityUom: QuantityUom.FT }],
          },
        };

        expect(result.quickLists).toEqual(expectedQuickList);
      });

      it('should add another product to an existing project in the quick list', () => {
        const state: SxmobileQuickListState = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [{ ...mockProductItem, quantity: 1, quantityUom: QuantityUom.EA }],
            },
          },
        };

        const newProductItem = { id: 'p1', name: 'Product 1' };
        const action = QuickListActions.addToQuickList({
          projectId: mockProjectId,
          productItem: newProductItem,
        });

        const result = quickListReducer(state, action);
        const expectedQuickList = {
          [mockProjectId]: {
            items: [
              { ...mockProductItem, quantity: 1, quantityUom: QuantityUom.EA },
              {
                ...mockProductItem,
                quantity: 1,
                quantityUom: QuantityUom.EA,
              },
            ],
          },
        };

        expect(result.quickLists).toEqual(expectedQuickList);
      });
    });

    describe('removeFromQuickList', () => {
      it('should remove a product from the quick list', () => {
        const initialStateWithProduct = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [{ ...mockProductItem, quantity: 1 }],
            },
          },
        };

        const action = QuickListActions.removeFromQuickList({
          projectId: mockProjectId,
          productId: mockProductItem.id,
        });

        const result = quickListReducer(initialStateWithProduct, action);
        const expectedQuickList = {};

        expect(result.quickLists).toEqual(expectedQuickList);
      });

      it('should remove a product from the quick list, existing list should be empty array', () => {
        const initialStateWithProduct = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [],
            },
          },
        };

        const action = QuickListActions.removeFromQuickList({
          projectId: mockProjectId,
          productId: mockProductItem.id,
        });

        const result = quickListReducer(initialStateWithProduct, action);
        const expectedQuickList = {};

        expect(result.quickLists).toEqual(expectedQuickList);
      });

      it('should not remove anything if the product is not in the quick list', () => {
        const initialStateWithProduct = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [{ ...mockProductItem, quantity: 1 }],
            },
          },
        };

        const nonExistingProductItem = { id: 'non-existing', name: 'Non-existing product' };
        const action = QuickListActions.removeFromQuickList({
          projectId: mockProjectId,
          productId: nonExistingProductItem.id,
        });

        const result = quickListReducer(initialStateWithProduct, action);

        expect(result.quickLists).toEqual(initialStateWithProduct.quickLists);
      });

      it('should keep quick lists unchanged when project does not exist', () => {
        const initialStateWithProduct = {
          ...initialState,
          quickLists: {
            otherProject: {
              items: [{ ...mockProductItem, quantity: 1 }],
            },
          },
        };

        const action = QuickListActions.removeFromQuickList({
          projectId: mockProjectId,
          productId: mockProductItem.id,
        });

        const result = quickListReducer(initialStateWithProduct, action);

        expect(result.quickLists).toEqual(initialStateWithProduct.quickLists);
      });
    });

    describe('changeProductQuantity', () => {
      it('should change the quantity of a product in the quick list', () => {
        const initialStateWithProduct = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [{ ...mockProductItem, quantity: 1 }],
            },
          },
        };

        const newQuantity = 5;
        const action = QuickListActions.changeProductQuantity({
          projectId: mockProjectId,
          productId: mockProductItem.id,
          quantity: newQuantity,
        });

        const result = quickListReducer(initialStateWithProduct, action);
        const expectedQuickList = {
          [mockProjectId]: {
            items: [{ ...mockProductItem, quantity: newQuantity }],
          },
        };

        expect(result.quickLists).toEqual(expectedQuickList);
      });

      it('should change the quantity of a product in the quick list, existing list should be empty array', () => {
        const initialStateWithProduct = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [],
            },
          },
        };

        const newQuantity = 5;
        const action = QuickListActions.changeProductQuantity({
          projectId: mockProjectId,
          productId: mockProductItem.id,
          quantity: newQuantity,
        });

        const result = quickListReducer(initialStateWithProduct, action);
        const expectedQuickList = {
          [mockProjectId]: {
            items: [],
          },
        };

        expect(result.quickLists).toEqual(expectedQuickList);
      });

      it('should not change anything if the product is not in the quick list', () => {
        const initialStateWithProduct = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [{ ...mockProductItem, quantity: 1 }],
            },
          },
        };

        const nonExistingProductItem = { id: 'non-existing', name: 'Non-existing product' };
        const newQuantity = 5;
        const action = QuickListActions.changeProductQuantity({
          projectId: mockProjectId,
          productId: nonExistingProductItem.id,
          quantity: newQuantity,
        });

        const result = quickListReducer(initialStateWithProduct, action);

        expect(result.quickLists).toEqual(initialStateWithProduct.quickLists);
      });

      it('should initialize an empty quick list when project does not exist', () => {
        const action = QuickListActions.changeProductQuantity({
          projectId: mockProjectId,
          productId: mockProductItem.id,
          quantity: 5,
        });

        const result = quickListReducer(initialState, action);

        expect(result.quickLists).toEqual({
          [mockProjectId]: {
            items: [],
          },
        });
      });
    });

    describe('addQuickListItemComment', () => {
      it('should add a comment of the product', () => {
        const initialStateWithProduct = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [{ ...mockProductItem, comment: 'comment' }],
            },
          },
        };

        const action = QuickListActions.addQuickListItemComment({
          projectId: mockProjectId,
          productItem: mockProductItem,
          comment: 'comment',
        });

        const result = quickListReducer(initialStateWithProduct, action);
        const expectedQuickList = {
          [mockProjectId]: {
            items: [{ ...mockProductItem, comment: 'comment' }],
          },
        };

        expect(result.quickLists).toEqual(expectedQuickList);
      });

      it('should add a comment of the product, empty existingList ', () => {
        const initialStateWithProduct = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [],
            },
          },
        };

        const action = QuickListActions.addQuickListItemComment({
          projectId: mockProjectId,
          productItem: mockProductItem,
          comment: 'comment',
        });

        const result = quickListReducer(initialStateWithProduct, action);
        const expectedQuickList = {
          [mockProjectId]: {
            items: [],
          },
        };

        expect(result.quickLists).toEqual(expectedQuickList);
      });

      it('should initialize empty items when project does not exist', () => {
        const action = QuickListActions.addQuickListItemComment({
          projectId: mockProjectId,
          productItem: mockProductItem,
          comment: 'comment',
        });

        const result = quickListReducer(initialState, action);

        expect(result.quickLists).toEqual({
          [mockProjectId]: {
            items: [],
          },
        });
      });
    });

    describe('updateQuickListComment', () => {
      it('should add a comment of the quickList', () => {
        const initialStateWithProduct = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [{ ...mockProductItem }],
              comment: 'comment',
            },
          },
        };

        const action = QuickListActions.updateQuickListComment({
          projectId: mockProjectId,
          comment: 'comment',
        });

        const result = quickListReducer(initialStateWithProduct, action);
        const expectedQuickList = {
          [mockProjectId]: {
            items: [{ ...mockProductItem }],
            comment: 'comment',
          },
        };

        expect(result.quickLists).toEqual(expectedQuickList);
      });

      it('should add a comment of the quickList, empty existingList', () => {
        const initialStateWithProduct = {
          ...initialState,
          quickLists: {
            ['2']: {
              items: [{ ...mockProductItem }],
              comment: 'comment',
            },
          },
        };

        const action = QuickListActions.updateQuickListComment({
          projectId: mockProjectId,
          comment: 'comment',
        });

        const result = quickListReducer(initialStateWithProduct, action);
        const expectedQuickList = {
          ['1']: [],
          ['2']: {
            items: [{ ...mockProductItem }],
            comment: 'comment',
          },
        };
        expect(result.quickLists).toEqual(expectedQuickList);
      });
    });

    describe('removeQuickListItemComment', () => {
      it('should remove a comment of the product', () => {
        const initialStateWithProduct = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [{ ...mockProductItem, comment: 'comment' }],
            },
          },
        };

        const action = QuickListActions.removeQuickListItemComment({
          projectId: mockProjectId,
          productItem: mockProductItem,
        });

        const result = quickListReducer(initialStateWithProduct, action);
        const expectedQuickList = {
          [mockProjectId]: {
            items: [{ ...mockProductItem }],
          },
        };

        expect(result.quickLists[mockProjectId].comment).toBeUndefined();
      });

      it('should remove a comment of the product, empty existingList ', () => {
        const initialStateWithProduct = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [],
            },
          },
        };

        const action = QuickListActions.removeQuickListItemComment({
          projectId: mockProjectId,
          productItem: mockProductItem,
        });

        const result = quickListReducer(initialStateWithProduct, action);
        const expectedQuickList = {
          [mockProjectId]: {
            items: [],
          },
        };

        expect(result.quickLists).toEqual(expectedQuickList);
        expect(result.quickLists[mockProjectId].comment).toBeUndefined();
      });

      it('should initialize empty items when project does not exist', () => {
        const action = QuickListActions.removeQuickListItemComment({
          projectId: mockProjectId,
          productItem: mockProductItem,
        });

        const result = quickListReducer(initialState, action);

        expect(result.quickLists).toEqual({
          [mockProjectId]: {
            items: [],
          },
        });
      });
    });

    describe('updateQuickListDate', () => {
      it('should handle case where quickLists is undefined and add a new date entry', () => {
        const timestamp = new Date().getTime();

        const initialStateWithoutQuickLists = {
          ...initialState,
          quickLists: undefined,
        };

        const action = QuickListActions.updateQuickListDate({
          projectId: mockProjectId,
          date: timestamp,
        });

        const result = quickListReducer(initialStateWithoutQuickLists, action);

        const expectedQuickList = [];

        expect(result.quickLists[mockProjectId]).toEqual(expectedQuickList);
      });

      it('should create an empty array for items if quickList entry exists without items', () => {
        const timestamp = new Date().getTime();

        const initialStateWithEmptyQuickList = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [],
              date: null,
            },
          },
        };

        const action = QuickListActions.updateQuickListDate({
          projectId: mockProjectId,
          date: timestamp,
        });

        const result = quickListReducer(initialStateWithEmptyQuickList, action);

        const expectedQuickList = {
          [mockProjectId]: {
            items: [],
            date: timestamp,
          },
        };

        expect(result.quickLists[mockProjectId]).toEqual(expectedQuickList[mockProjectId]);
      });

      it('should update an existing quickList entry with a new date', () => {
        const timestamp = new Date().getTime();

        const initialStateWithExistingQuickList = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [{ ...mockProductItem }],
              date: null,
            },
          },
        };

        const action = QuickListActions.updateQuickListDate({
          projectId: mockProjectId,
          date: timestamp,
        });

        const result = quickListReducer(initialStateWithExistingQuickList, action);

        const expectedQuickList = {
          [mockProjectId]: {
            items: [{ ...mockProductItem }],
            date: timestamp,
          },
        };

        expect(result.quickLists[mockProjectId]).toEqual(expectedQuickList[mockProjectId]);
      });

      it('should create an empty quickList if no entry exists for the projectId', () => {
        const timestamp = new Date().getTime();

        const initialStateWithoutProject = {
          ...initialState,
          quickLists: {},
        };

        const action = QuickListActions.updateQuickListDate({
          projectId: mockProjectId,
          date: timestamp,
        });

        const result = quickListReducer(initialStateWithoutProject, action);

        const expectedQuickList = [];

        expect(result.quickLists[mockProjectId]).toEqual(expectedQuickList);
      });
    });

    describe('updateQuickListDeliveryAddress', () => {
      it('should handle case where quickLists is undefined and add a new address entry', () => {
        const initialStateWithoutQuickLists = {
          ...initialState,
          quickLists: undefined,
        };

        const action = QuickListActions.updateQuickListDeliveryAddress({
          projectId: mockProjectId,
          address: 'address 1',
        });

        const result = quickListReducer(initialStateWithoutQuickLists, action);

        const expectedQuickList = [];

        expect(result.quickLists[mockProjectId]).toEqual(expectedQuickList);
      });

      it('should create an empty array for items if quickList entry exists without items', () => {
        const initialStateWithEmptyQuickList = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [],
              address: null,
            },
          },
        };

        const action = QuickListActions.updateQuickListDeliveryAddress({
          projectId: mockProjectId,
          address: 'address 1',
        });

        const result = quickListReducer(initialStateWithEmptyQuickList, action);

        const expectedQuickList = {
          [mockProjectId]: {
            items: [],
            address: 'address 1',
          },
        };

        expect(result.quickLists[mockProjectId]).toEqual(expectedQuickList[mockProjectId]);
      });

      it('should update an existing quickList entry with a new address value', () => {
        const initialStateWithExistingQuickList = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [{ ...mockProductItem }],
              address: 'address 1',
            },
          },
        };

        const action = QuickListActions.updateQuickListDeliveryAddress({
          projectId: mockProjectId,
          address: 'address 2',
        });

        const result = quickListReducer(initialStateWithExistingQuickList, action);

        const expectedQuickList = {
          [mockProjectId]: {
            items: [{ ...mockProductItem }],
            address: 'address 2',
          },
        };

        expect(result.quickLists[mockProjectId]).toEqual(expectedQuickList[mockProjectId]);
      });
    });
  });

  describe('submitQuickList', () => {
    it('should handle case where quickLists is undefined and add a new date entry', () => {
      const mockProjectId = '1';
      const initialStateWithoutQuickLists = {
        ...initialState,
        quickLists: {
          [mockProjectId]: {
            items: [{ ...mockProductItem }],
          },
        },
      };

      const action = QuickListActions.submitQuickListSuccess({
        projectId: mockProjectId,
      });

      const result = quickListReducer(initialStateWithoutQuickLists, action);

      const expectedQuickList = {};

      expect(result.quickLists).toEqual(expectedQuickList);
    });
  });

  describe('updateCustomQuickListItemDescription', () => {
    const mockProjectId = '1';

    it('should add a comment of the product', () => {
      const initialStateWithProduct = {
        ...initialState,
        quickLists: {
          [mockProjectId]: {
            items: [{ ...CUSTOM_ITEM }],
          },
        },
      };

      const action = QuickListActions.updateCustomQuickListItemDescription({
        projectId: mockProjectId,
        productItem: CUSTOM_ITEM,
        description: 'description',
      });

      const result = quickListReducer(initialStateWithProduct, action);
      const expectedQuickList = {
        [mockProjectId]: {
          items: [{ ...CUSTOM_ITEM, description: 'description' }],
        },
      };

      expect(result.quickLists).toEqual(expectedQuickList);
    });

    it('should add a comment of the product, empty existingList', () => {
      const initialStateWithProduct = {
        ...initialState,
        quickLists: {
          [mockProjectId]: {
            items: [],
          },
        },
      };

      const action = QuickListActions.updateCustomQuickListItemDescription({
        projectId: mockProjectId,
        productItem: CUSTOM_ITEM,
        description: 'description',
      });

      const result = quickListReducer(initialStateWithProduct, action);
      const expectedQuickList = {
        [mockProjectId]: {
          items: [],
        },
      };

      expect(result.quickLists).toEqual(expectedQuickList);
    });

    it('should initialize empty items when project does not exist', () => {
      const action = QuickListActions.updateCustomQuickListItemDescription({
        projectId: mockProjectId,
        productItem: CUSTOM_ITEM,
        description: 'description',
      });

      const result = quickListReducer(initialState, action);

      expect(result.quickLists).toEqual({
        [mockProjectId]: {
          items: [],
        },
      });
    });
  });

  describe('updateRequisitionName', () => {
    const mockProjectId = '1';

    it('should update an existing quickList entry with a new name value', () => {
      const initialStateWithExistingQuickList = {
        ...initialState,
        quickLists: {
          [mockProjectId]: {
            items: [{ ...mockProductItem }],
            name: 'test name',
          },
        },
      };

      const action = QuickListActions.updateRequisitionName({
        projectId: mockProjectId,
        name: 'test name',
      });

      const result = quickListReducer(initialStateWithExistingQuickList, action);

      const expectedQuickList = {
        [mockProjectId]: {
          items: [{ ...mockProductItem }],
          name: 'test name',
        },
      };

      expect(result.quickLists[mockProjectId]).toEqual(expectedQuickList[mockProjectId]);
    });

    it('should update an existing quickList entry with a new name value, empty existingList', () => {
      const initialStateWithExistingQuickList = {
        ...initialState,
        quickLists: null,
      };

      const action = QuickListActions.updateRequisitionName({
        projectId: mockProjectId,
        name: 'test name',
      });

      const result = quickListReducer(initialStateWithExistingQuickList, action);

      expect(result.quickLists[mockProjectId]).toEqual([]);
    });
  });

  describe('resetState', () => {
    it('should reset current state to initial', () => {
      const expectedResult = { ...initialState, quickLists: null };
      const action = QuickListActions.resetState();
      const result = quickListReducer(initialState, action);

      expect(result).toEqual(expectedResult);
    });
  });
});
