import { Pipe, PipeTransform } from '@angular/core';
import { ContactViewModel } from '../../../src/app/models/contact-view-model';

@Pipe({
    name: 'pipefilter',
    pure: false
})
export class FilterPipe implements PipeTransform {
    transform(items: ContactViewModel[], filter: string): any {
        if (!items || !filter) {
            return items;
        }
        return items.filter(item => item.companyName.toUpperCase().startsWith(filter.toUpperCase()) ||
            item.lastName.toUpperCase().startsWith(filter.toUpperCase()) ||
            item.firstName.toUpperCase().startsWith(filter.toUpperCase()));
    }
}
