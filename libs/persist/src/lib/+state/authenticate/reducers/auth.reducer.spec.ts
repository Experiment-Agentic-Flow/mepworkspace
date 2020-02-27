import { authreducer } from "./auth.reducer";
import { SetToken, ClearToken, SessionAcquired, ClearSession, FailedMcaaAuthentication } from "../actions/actions";
import { SessionToken, AuthState, authInitialState } from "@hcworkspace/data-models/estimate-models";

describe('auth reducer', () => {

    class fakeToken implements SessionToken {
        uuid: string;
        expires: string;
        accessToken: string;
        idToken: string;
        name: string;
        email: string;
        roles: string[];
        jwt: string;
    }

    class fakeState implements AuthState {
        token: SessionToken;
        accessToken: string;
        authenticated: boolean;
        sessionAcquired: boolean;
        mcaaAuthDetails: null;
        accessTokenExpiration: null;
    }

    beforeEach(() => {
    });

    describe('valid auth actions', () => {
        describe('default', () => {
            it('should return init state', () => {
                const action = {} as any;
                const newState = authreducer(undefined, action);

                expect(newState).toEqual(authInitialState);
            });
        });

        it('should set the authenticated flag true', () => {
            const initial = authInitialState;
            const setToken = new SetToken(new fakeToken());

            const result = authreducer(initial, setToken);
            expect(result.authenticated).toBe(true);
        });

        it('should set the mcaaAuthDetails in state to undefined and invalid to true when the FailedMcaaAuthentication action is called', () => {
            const initial = authInitialState;
            const failedMccaAuthenticationAction = new FailedMcaaAuthentication();

            const result = authreducer(initial, failedMccaAuthenticationAction);
            expect(result.mcaaAuthDetails).toEqual({
                mcaaToken: undefined,
                mcaaLinkDate: undefined,
                mcaaTokenExpired: undefined,
                invalidMcaaToken: true
            });
        });

        it('should reset state', () => {
            const fake = new fakeState();
            fake.accessToken = 'boo';
            fake.authenticated = true;

            const clearToken = new ClearToken();

            const result = authreducer(fake, clearToken);
            expect(result).toEqual(authInitialState);
        });

        it('should acquire token', () => {
            const fake = new fakeState();
            fake.accessToken = 'boo';
            fake.authenticated = true;
            fake.sessionAcquired = false;

            const action = new SessionAcquired();

            const result = authreducer(fake, action);
            expect(result.sessionAcquired).toEqual(true);

        });

        it('should acquire token', () => {
            const fake = new fakeState();
            fake.accessToken = 'boo';
            fake.authenticated = true;
            fake.sessionAcquired = true;

            const action = new ClearSession();

            const result = authreducer(fake, action);
            expect(result.sessionAcquired).toEqual(false);
        });
    })
})