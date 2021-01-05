import {
    McaaState,
    mcaaReducer,
    initialState as reducerInitialState
} from './mcaa.reducer';
import * as McaaActions from './mcaa.actions';

describe('Mcaa Reducer', () => {
    beforeEach(() => { });

    it('should return initial state', () => {
        const action = {} as any;
        const newState = mcaaReducer(undefined, action);

        expect(newState).toBe(reducerInitialState);
    });

    describe('saveMcaaDetails', () => {
        it('should save mcaa details', () => {
            const payload = {
                mcaaLinkDate: new Date(),
                mcaaToken: 'mcaaToken',
                mcaaTokenExpired: false
            };
            const action = McaaActions.saveMcaaDetails(payload);
            const newState: McaaState = mcaaReducer(reducerInitialState, action);

            expect(newState.mcaaAuthDetails).not.toBe(reducerInitialState.mcaaAuthDetails);
            expect(newState.mcaaAuthDetails).toEqual(payload);
        });
    });

    describe('expireMcaaToken', () => {
        it('should set the mcaa token as expired', () => {
            const payload = {
                mcaaLinkDate: new Date(),
                mcaaToken: 'mcaaToken',
                mcaaTokenExpired: false
            };
            const action = McaaActions.expireMcaaToken(payload);
            const newState: McaaState = mcaaReducer(reducerInitialState, action);

            expect(newState.mcaaAuthDetails.mcaaTokenExpired).toBeTruthy();
        });
    });

    describe('failedMcaaAuthentication', () => {
        it('should clear mcaa auth detail and set token is invalid', () => {
            const state = {
                mcaaAuthDetails: {
                    mcaaLinkDate: new Date(),
                    mcaaToken: 'mcaaToken',
                    mcaaTokenExpired: false
                }
            };
            const action = McaaActions.failedMcaaAuthentication();
            const newState: McaaState = mcaaReducer(state, action);

            expect(newState.mcaaAuthDetails).toEqual({
                mcaaLinkDate: undefined,
                mcaaToken: undefined,
                mcaaTokenExpired: undefined,
                invalidMcaaToken: true
            });
        });
    });

    describe('clearMcaaToken', () => {
        it('should clear mcaa details and set to initial state', () => {
            const state = {
                mcaaAuthDetails: {
                    mcaaLinkDate: new Date(),
                    mcaaToken: 'mcaaToken',
                    mcaaTokenExpired: false
                }
            };
            const action = McaaActions.clearMcaaToken();
            const newState: McaaState = mcaaReducer(state, action);

            expect(newState.mcaaAuthDetails).toEqual(reducerInitialState.mcaaAuthDetails);
        });
    });
});
