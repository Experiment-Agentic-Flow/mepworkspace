// Reducer skeleton
export interface QuantityTakeoffOrchestratorState {
  dummy: boolean;
}

export const initialState: QuantityTakeoffOrchestratorState = {
  dummy: false,
};

export function quantityTakeoffOrchestratorReducer(state = initialState, action: any): QuantityTakeoffOrchestratorState {
  switch (action.type) {
    default:
      return state;
  }
}
