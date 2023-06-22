import { createReducer, on } from "@ngrx/store";
import * as ModelsActions from "./models.actions";

import { state } from "@angular/animations";

export const MODELS_FEATURE_KEY = 'models';

export interface ModelsState{
    modelsList: any[];
    modelsLoaded:boolean;
}
export const initialState: ModelsState ={
    modelsList:[],
    modelsLoaded:false
}

export const modelsReducer = createReducer<ModelsState>(
    initialState,
    on(ModelsActions.loadModels, (state)=>({
        ...state,
        modelsList:[],
        modelsLoaded:false,
    })),
    on(ModelsActions.modelsLoaded,(state,action)=>({
        ...state,
        modelsList:action.payload,
        modelsLoaded:true
    }))

)