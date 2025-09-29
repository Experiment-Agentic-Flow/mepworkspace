// Reducer skeleton
export interface ModelsOrchestratorState {
  dummy: boolean;
}

export const initialState: ModelsOrchestratorState = {
  dummy: false,
};

export function modelsOrchestratorReducer(state = initialState, action: any): ModelsOrchestratorState {
  switch (action.type) {
    default:
      return state;
  }
}
