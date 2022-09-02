import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common'; // For ngClass
import { MatIconModule } from '@angular/material/icon'; // For svgIcon
import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { WjInputModule } from '@grapecity/wijmo.angular2.input';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
// TODO: Any other ways instead of factoring out twine-common/spreadsheet modules?

import { InsertColumnComponent } from './insert-column/insert-column.component';
import { SpreadsheetComponent } from './spreadsheet.component';
import { UnitEditorComponent } from './unit-editor/unit-editor.component';
import { FormsModule } from '@angular/forms';
import { PrintOptionComponent} from './print-option/print-option.component';
import { UiCommonModule } from '../../ui-common.module';
import { ColumnPopupComponent } from './column-popup.component';
import { GridOptionsPopupComponent } from './grid-options-popup.component';
import { ClipboardInstructionComponent } from './clipboard-instruction/clipboard-instruction.component';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';


@NgModule({
    imports: [
        CommonModule, MatIconModule, FormsModule, WjGridModule, WjInputModule, TranslocoModule, TranslocoLocaleModule.init(), UiCommonModule, UtilsCommonModule
    ],
    declarations: [
        InsertColumnComponent, UnitEditorComponent, SpreadsheetComponent, ColumnPopupComponent, GridOptionsPopupComponent, PrintOptionComponent, ClipboardInstructionComponent
    ],
    exports: [
        InsertColumnComponent, UnitEditorComponent, SpreadsheetComponent, ColumnPopupComponent, GridOptionsPopupComponent, PrintOptionComponent
    ]
})
export class TwineSpreadsheetModule {}
