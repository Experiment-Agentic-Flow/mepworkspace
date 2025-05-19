import { createReducer, on } from '@ngrx/store';
import { QuantityUom } from '@hcworkspace/sxmobile/shared/model';
import * as quickListActions from './quick-list.actions';

export const QUICK_LIST_FEATURE_KEY = 'quickList';

export interface SxmobileQuickListState {
  quickLists: {};
  activeQuickList: string;
}

export interface QuickListPartialState {
  readonly [QUICK_LIST_FEATURE_KEY]: SxmobileQuickListState;
}

export const initialState: SxmobileQuickListState = {
  quickLists: {},
  activeQuickList: null,
};

const emptyStateCopy: SxmobileQuickListState = {
  quickLists: null,
  activeQuickList: null,
};

export const quickListReducer = createReducer(
  initialState,
  on(quickListActions.updateQuickListState, (state, { restoredState }) => ({
    ...state,
    ...restoredState,
  })),
  on(quickListActions.setActiveQuickList, (state, action) => ({
    ...state,
    activeQuickList: action.activeQuickList,
  })),
  on(quickListActions.resetActiveQuickList, (state) => ({
    ...state,
    activeQuickList: initialState.activeQuickList,
  })),
  on(quickListActions.addToQuickList, (state, { projectId, productItem }) => {
    const updatedQuickLists = state.quickLists;
    const existingList = updatedQuickLists[projectId]?.items?.length ? [...updatedQuickLists[projectId]?.items] : [];

    existingList.push({
      ...productItem,
      quantity: productItem.quantity ? productItem.quantity : 1,
      quantityUom: productItem.quantityUom ? productItem.quantityUom : QuantityUom.EA,
    });

    return {
      ...state,
      quickLists: {
        ...updatedQuickLists,
        [projectId]: {
          ...updatedQuickLists[projectId],
          items: existingList,
        },
      },
    };
  }),
  on(quickListActions.removeFromQuickList, (state, { projectId, productId }) => {
    const updatedQuickLists = state.quickLists;
    const existingList = updatedQuickLists[projectId]?.items?.length ? [...updatedQuickLists[projectId]?.items] : [];
    const index = existingList.findIndex((item) => item.id === productId);

    if (index !== -1) {
      existingList.splice(index, 1);
    }

    if (!existingList.length) {
      const { [projectId]: omittedProperty, ...remainingQuickLists }: { [key: string]: {} } = updatedQuickLists;
      return {
        ...state,
        quickLists: remainingQuickLists,
      };
    }

    return {
      ...state,
      quickLists: {
        ...updatedQuickLists,
        [projectId]: {
          ...updatedQuickLists[projectId],
          items: existingList,
        },
      },
    };
  }),

  on(quickListActions.changeProductQuantity, (state, { projectId, productId, quantity }) => {
    const updatedQuickLists = state.quickLists;
    const existingList = updatedQuickLists[projectId]?.items?.length ? [...updatedQuickLists[projectId]?.items] : [];
    const index = existingList.findIndex((item) => item.id === productId);

    if (index !== -1) {
      existingList[index] = {
        ...existingList[index],
        quantity,
      };
    }

    return {
      ...state,
      quickLists: {
        ...updatedQuickLists,
        [projectId]: {
          ...updatedQuickLists[projectId],
          items: existingList,
        },
      },
    };
  }),

  on(quickListActions.addQuickListItemComment, (state, { projectId, productItem, comment }) => {
    const updatedQuickLists = state.quickLists;
    const existingList = updatedQuickLists[projectId]?.items?.length ? [...updatedQuickLists[projectId]?.items] : [];
    const index = existingList.findIndex((item) => item.id === productItem.id);

    if (index !== -1) {
      existingList[index] = {
        ...existingList[index],
        comment,
      };
    }

    return {
      ...state,
      quickLists: {
        ...updatedQuickLists,
        [projectId]: {
          ...updatedQuickLists[projectId],
          items: existingList,
        },
      },
    };
  }),

  on(quickListActions.updateQuickListComment, (state, { projectId, comment }) => {
    const updatedQuickLists = state.quickLists;
    let existingList = !!updatedQuickLists[projectId] ? [updatedQuickLists[projectId]] : [];

    if (existingList.length) {
      existingList = {
        ...existingList[0],
        comment,
      };
    }

    return {
      ...state,
      quickLists: {
        ...updatedQuickLists,
        [projectId]: existingList,
      },
    };
  }),

  on(quickListActions.removeQuickListItemComment, (state, { projectId, productItem }) => {
    const updatedQuickLists = state.quickLists;
    const existingList = updatedQuickLists[projectId]?.items?.length ? [...updatedQuickLists[projectId]?.items] : [];
    const index = existingList.findIndex((item) => item.id === productItem.id);

    if (index !== -1) {
      existingList[index] = {
        ...existingList[index],
        comment: ''
      };
    }

    return {
      ...state,
      quickLists: {
        ...updatedQuickLists,
        [projectId]: {
          ...updatedQuickLists[projectId],
          items: existingList,
        },
      },
    };
  }),

  on(quickListActions.updateQuickListDate, (state, { projectId, date }) => {
    const updatedQuickLists = state.quickLists || {};
    let existingList = !!updatedQuickLists[projectId] ? [updatedQuickLists[projectId]] : [];

    if (existingList.length) {
      existingList = {
        ...existingList[0],
        date,
      };
    }

    return {
      ...state,
      quickLists: {
        ...updatedQuickLists,
        [projectId]: existingList,
      },
    };
  }),

  on(quickListActions.updateQuickListDeliveryAddress, (state, { projectId, address }) => {
    const updatedQuickLists = state.quickLists || {};

    let existingList = !!updatedQuickLists[projectId] ? [updatedQuickLists[projectId]] : [];

    if (existingList.length) {
      existingList = {
        ...existingList[0],
        address,
      };
    }

    return {
      ...state,
      quickLists: {
        ...updatedQuickLists,
        [projectId]: existingList,
      },
    };
  }),

  on(quickListActions.submitQuickListSuccess, (state, { projectId }) => {
    const updatedQuickLists = { ...state.quickLists };

    delete updatedQuickLists[projectId];

    return {
      ...state,
      quickLists: updatedQuickLists,
    };
  }),
  on(quickListActions.updateCustomQuickListItemDescription, (state, { projectId, productItem, description }) => {
    const updatedQuickLists = state.quickLists;
    const existingList = updatedQuickLists[projectId]?.items?.length ? [...updatedQuickLists[projectId]?.items] : [];
    const index = existingList.findIndex((item) => item.id === productItem.id);

    if (index !== -1) {
      existingList[index] = {
        ...existingList[index],
        description: description,
      };
    }

    return {
      ...state,
      quickLists: {
        ...updatedQuickLists,
        [projectId]: {
          ...updatedQuickLists[projectId],
          items: existingList,
        },
      },
    };
  }),
  on(quickListActions.updateRequisitionName, (state, { projectId, name }) => {
    const updatedQuickLists = state.quickLists || {};

    let existingList = !!updatedQuickLists[projectId] ? [updatedQuickLists[projectId]] : [];

    if (existingList.length) {
      existingList = {
        ...existingList[0],
        name,
      };
    }

    return {
      ...state,
      quickLists: {
        ...updatedQuickLists,
        [projectId]: existingList,
      },
    };
  }),
  on(quickListActions.resetState, () => {
    return emptyStateCopy;
  })
);
