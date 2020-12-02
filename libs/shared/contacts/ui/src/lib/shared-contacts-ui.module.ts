import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContactSelectComponent } from './shared/contact-select/contact-select.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgOptionHighlightModule } from '@ng-select/ng-option-highlight';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslocoModule } from '@ngneat/transloco';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    NgSelectModule,
    NgOptionHighlightModule
  ],
  declarations: [
    ContactSelectComponent
  ],
  exports: [
    ContactSelectComponent
  ]
})
export class SharedContactsUiModule {}
