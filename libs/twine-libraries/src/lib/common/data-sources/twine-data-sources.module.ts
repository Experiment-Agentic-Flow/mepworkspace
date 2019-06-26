import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { SelectedItemDataSourceComponent } from "./selected-item-data-source/selected-item-data-source.component";
import { GetSuggestionsDataSourceComponent } from "./get-suggestions-data-source/get-suggestions-data-source";



@NgModule({
  imports: [
    CommonModule
  ],
  declarations: [
    GetSuggestionsDataSourceComponent,
    SelectedItemDataSourceComponent
  ],
  exports: [
    GetSuggestionsDataSourceComponent,
    SelectedItemDataSourceComponent
  ]
})
export class TwineDataSourcesModule { }