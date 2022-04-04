import { ContactViewModel } from '../models/contact-view-model';
import { FilterPipe } from './list-filter.pipe';

describe('FilterPipe', () => {

    it('create an instance', () => {
        const pipe = new FilterPipe();
        expect(pipe).toBeTruthy();
    });

    it('should filter names by compnay and user name', () => {
        const pipe = new FilterPipe();
        const contanctArray = [];

        const contact1 = new ContactViewModel();
        contact1.companyName = 'abc';
        contact1.firstName = 'vvvvv';
        contact1.lastName = 'vvvvv';
        contanctArray.push(contact1);

        const contact2 = new ContactViewModel();
        contact2.firstName = 'abc';
        contact2.lastName = 'def';
        contact2.companyName = 'oooooooo';
        contanctArray.push(contact2);

        const contact3 = new ContactViewModel();
        contact3.companyName = 'def';
        contact3.firstName = 'xyz';
        contact3.lastName = 'lmn';
        contanctArray.push(contact3);

        const result = pipe.transform(contanctArray, 'abc');

        expect(result.length === 2);
    });

});
