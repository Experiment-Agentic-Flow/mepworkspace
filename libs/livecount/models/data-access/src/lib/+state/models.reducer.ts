import { createReducer, on } from "@ngrx/store";
import * as ModelsActions from "./models.actions";

import { state } from "@angular/animations";

export const MODELS_FEATURE_KEY = 'models';

export interface ModelsState{
    modelsList: any[];
    loaded:boolean;
}
export const initialState: ModelsState ={
    modelsList:[],
    loaded:false
}

export const modelsReducer = createReducer<ModelsState>(
    initialState,
    on(ModelsActions.loadModels, (state)=>({
        ...state,
        modelsList:[],
        loaded:false,
    })),
    on(ModelsActions.modelsLoaded,(state,action)=>({
        ...state,
        modelsList:action.payload,
        loaded:true
    }))

)