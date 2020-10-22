import { DxPopupModule } from 'devextreme-angular';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContactSelectComponent } from './shared/contact-select/contact-select.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgOptionHighlightModule } from '@ng-select/ng-option-highlight';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@ngneat/transloco';
import { ContactPopupComponent } from './shared/contact-popup/contact-popup.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    TranslocoModule,
    NgSelectModule,
    NgOptionHighlightModule,
    DxPopupModule
  ],
  declarations: [
    ContactSelectComponent,
    ContactPopupComponent
  ],
  exports: [
    ContactSelectComponent,
    ContactPopupComponent
  ]
})
export class ContactsUiModule {}
