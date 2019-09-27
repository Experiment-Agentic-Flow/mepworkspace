import { initialState, authreducer, AuthState } from "./auth.reducer";
import { SetToken, ClearToken, SessionAcquired, ClearSession } from "../actions/actions";
import { SessionToken } from "../../../authenticate/model/sessionToken.model";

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
    }


    beforeEach(() => {

    });

    describe('valid auth actions', () => {

        describe('default', () => {
            it('should return init state', () => {
                const action = {} as any;
                const newState = authreducer(undefined, action);

                expect(newState).toEqual(initialState);
            });
        });
        it('should set the authenticated flag true', () => {

            const initial = initialState;
            const setToken = new SetToken(new fakeToken());

            const result = authreducer(initial, setToken);
            expect(result.authenticated).toBe(true);
        });

        it('should reset state', () => {

            const fake = new fakeState();
            fake.accessToken = 'boo';
            fake.authenticated = true;

            const clearToken = new ClearToken();

            const result = authreducer(fake, clearToken);
            expect(result).toEqual(initialState);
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