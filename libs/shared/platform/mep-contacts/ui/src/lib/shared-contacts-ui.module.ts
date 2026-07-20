import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContactSelectComponent } from './shared/contact-select/contact-select.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { SharedUserInterfaceDirectivesModule } from '@hcworkspace/shared/user-interface/directives';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    NgSelectModule,
    SharedUserInterfaceDirectivesModule,
  ],
  declarations: [ContactSelectComponent],
  exports: [ContactSelectComponent],
})
export class SharedContactsUiModule {}
