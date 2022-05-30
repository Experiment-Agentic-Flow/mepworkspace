import { Action, createAction } from '@ngrx/store';

import * as AssembliesActions from './assemblies.actions';
import { AssembliesState, reducer } from './assemblies.reducer';

describe('Assemblies Reducer', () => {
    let initialState: AssembliesState;

    beforeEach(() => {
        initialState = {
            isAssetManagerLoaded: false
        };
    });

    it('SetAssetManager - should set to false the isAssetManagerLoaded', () => {
        const setAssetManagerAction = AssembliesActions.setAssetManager(
            {
                environment: '',
                accessToken: '',
                idToken: ''
            }
        );

        const newState = reducer(initialState, setAssetManagerAction);
        expect(newState).toEqual({ ...initialState, isAssetManagerLoaded: false });
    });

    it('SetAssetManagerSuccess - should set to true the isAssetManagerLoaded', () => {
        const setAssetManagerAction = AssembliesActions.setAssetManagerSuccess(
            {
                isConfigured: true
            }
        );

        const newState = reducer(initialState, setAssetManagerAction);
        expect(newState).toEqual({ ...initialState, isAssetManagerLoaded: true });
    });
});
