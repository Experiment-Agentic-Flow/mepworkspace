import { AuthFacade } from "./auth.facade";

describe('AuthFacade', () => {
    describe('userId$', () => {
        it('Should return the userId from auth state', () => {
            let storeStub = {
                select(selector: (state) => any) {
                    return selector({ auth: { token: { uuid: 'user-id-aaa' } } });
                }
            };

            let subject = new AuthFacade(<any>storeStub);
            subject.userId$.subscribe(v => expect(v).toBe('user-id-aaa'));
        });
    });
})