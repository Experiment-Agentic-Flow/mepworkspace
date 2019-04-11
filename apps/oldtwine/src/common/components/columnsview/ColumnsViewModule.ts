/*
 * this code was for ProjectSight - TWINE will  do things differently
 */
/*
// NOTE: Made columnsview a module so we could easily associate the PerfectScrollbarModule with it.
// Now, when another module imports it will get the needed PerfectScrollbarModule as well.
// https://github.com/zefoy/ngx-perfect-scrollbar

import { NgModule } from '@angular/core'

import { PerfectScrollbarModule, PerfectScrollbarConfigInterface, PERFECT_SCROLLBAR_CONFIG } from 'ngx-perfect-scrollbar'

import { ColumnsViewComponent } from './ColumnsViewComponent'
import { ColumnsViewSource, ColumnMovedArgs } from './ColumnsViewSource'
import { ColumnLoader } from './ColumnsLoader'

const DEFAULT_PERFECT_SCROLLBAR_CONFIG: PerfectScrollbarConfigInterface = {
    suppressScrollX: true
};

@NgModule({
    imports: [
        PerfectScrollbarModule
    ],
    declarations: [
        ColumnsViewComponent
    ],
    exports: [
        ColumnsViewComponent
    ],
    providers: [
        {
            provide: PERFECT_SCROLLBAR_CONFIG,
            useValue: DEFAULT_PERFECT_SCROLLBAR_CONFIG
        }
    ]
})
export class ColumnsViewModule {

}

export { ColumnsViewSource, ColumnMovedArgs, ColumnLoader}
*/
