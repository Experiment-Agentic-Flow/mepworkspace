import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common'; // For ngClass
import { WjGridModule } from '@mescius/wijmo.angular2.grid';
import { WjInputModule } from '@mescius/wijmo.angular2.input';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
// TODO: Any other ways instead of factoring out twine-common/spreadsheet modules?

import { InsertColumnComponent } from './insert-column/insert-column.component';
import { SpreadsheetComponent } from './spreadsheet.component';
import { UnitEditorComponent } from './unit-editor/unit-editor.component';
import { FormsModule } from '@angular/forms';
import { PrintOptionComponent} from './print-option/print-option.component';
import { ColumnPopupComponent } from './column-popup.component';
import { GridOptionsPopupComponent } from './grid-options-popup.component';
import { ClipboardInstructionComponent } from './clipboard-instruction/clipboard-instruction.component';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { TablePopupComponent } from './table-popup/table-popup.component';
import { SelectDialogComponent } from './select-dialog/select-dialog.component';
import { ModifyCellsComponent } from './modify-cells/modify-cells.component';


@NgModule({
    imports: [
        CommonModule, FormsModule, WjGridModule, WjInputModule, TranslocoModule, TranslocoLocaleModule, UiCommonModule, UtilsCommonModule
    ],
    declarations: [
        InsertColumnComponent,
        UnitEditorComponent,
        SpreadsheetComponent,
        ColumnPopupComponent,
        ModifyCellsComponent,
        GridOptionsPopupComponent,
        PrintOptionComponent,
        ClipboardInstructionComponent,
        TablePopupComponent,
        SelectDialogComponent
    ],
    exports: [
        InsertColumnComponent,
        UnitEditorComponent,
        SpreadsheetComponent,
        ColumnPopupComponent,
        ModifyCellsComponent,
        GridOptionsPopupComponent,
        PrintOptionComponent,
        TablePopupComponent,
        SelectDialogComponent
    ]
})
export class TwineSpreadsheetModule {}
