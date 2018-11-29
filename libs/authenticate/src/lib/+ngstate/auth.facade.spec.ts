import { AuthFacade } from "./auth.facade";

fdescribe('AuthFacade', () => {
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

        it('should confirm the user is a trimble admin', () => {
            const storeStub = {
                select(selector: (state) => any) {
                    return selector( { auth: { token: { roles: ['theron-admin']  }}});
                }
            }
            const subject = new AuthFacade(<any>storeStub);
            subject.isTrimbleAdmin$.subscribe(v => expect(v).toBe(true));
        })
    });
})