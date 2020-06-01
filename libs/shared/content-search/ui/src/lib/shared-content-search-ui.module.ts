import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SearchBarComponent } from './default-components/search-bar/search-bar.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule.init()
  ],
  exports: [SearchBarComponent],
  declarations: [SearchBarComponent],
  entryComponents: [SearchBarComponent]
})
export class SharedContentSearchUiModule { }
