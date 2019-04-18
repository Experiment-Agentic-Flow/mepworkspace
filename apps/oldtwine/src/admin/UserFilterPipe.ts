import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'userFilterPipe',
    pure:false
})

export class UserFilterPipe implements PipeTransform {

    transform(items: any, data: any): any {
        var i = 0;

        //if (items) {
        //    return items.filter(x => {
        //        return x.userName.toLowerCase().includes('kathy davies');
        //    });
        //}
        //else {
            return items;
        //}
    }
}
