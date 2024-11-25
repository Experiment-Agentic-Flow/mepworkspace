import { createReducer, on } from '@ngrx/store';
import { QuantityUom } from '@hcworkspace/sxmobile/projects/model';
import * as projectsActions from './quick-list.actions';

export const QUICK_LIST_FEATURE_KEY = 'quick-list';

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

export const quickListReducer = createReducer(
  initialState,

  on(projectsActions.setActiveQuickList, (state, action) => ({
    ...state,
    activeQuickList: action.activeQuickList,
  })),
  on(projectsActions.resetActiveQuickList, (state) => ({
    ...state,
    activeQuickList: initialState.activeQuickList,
  })),
  on(projectsActions.addToQuickList, (state, { projectId, productItem }) => {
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
  on(projectsActions.removeFromQuickList, (state, { projectId, productId }) => {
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

  on(projectsActions.changeProductQuantity, (state, { projectId, productId, quantity }) => {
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

  on(projectsActions.addQuickListItemComment, (state, { projectId, productItem, comment }) => {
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

  on(projectsActions.updateQuickListComment, (state, { projectId, comment }) => {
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

  on(projectsActions.updateQuickListDate, (state, { projectId, date }) => {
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

  on(projectsActions.updateQuickListDeliveryAddress, (state, { projectId, address }) => {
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

  on(projectsActions.submitQuickListSuccess, (state, { projectId }) => {
    const updatedQuickLists = { ...state.quickLists };

    delete updatedQuickLists[projectId];

    return {
      ...state,
      quickLists: updatedQuickLists,
    };
  }),
  on(projectsActions.updateCustomQuickListItemName, (state, { projectId, productItem, name }) => {
    const updatedQuickLists = state.quickLists;
    const existingList = updatedQuickLists[projectId]?.items?.length ? [...updatedQuickLists[projectId]?.items] : [];
    const index = existingList.findIndex((item) => item.id === productItem.id);

    if (index !== -1) {
      existingList[index] = {
        ...existingList[index],
        productName: name,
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
  on(projectsActions.updateRequisitionName, (state, { projectId, name }) => {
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
  })
);
