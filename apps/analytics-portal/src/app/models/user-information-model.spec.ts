import { UserInformationModel } from './user-information-model';

describe('UserInformationModel', () => {
    it('should create an instance', () => {
        expect(new UserInformationModel('a', 'b')).toBeTruthy();
    });
});
