import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslocoModule } from '@ngneat/transloco';
import { UtilsCommonModule } from '@hcworkspace/shared-legacy-utils-common';
import { SharedUiModule } from '@hcworkspace/shared-legacy-ui';
import { SiteSelectComponent } from './shared/site-select/site-select.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgOptionHighlightModule } from '@ng-select/ng-option-highlight';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    UtilsCommonModule,
    SharedUiModule,
    NgSelectModule,
    NgOptionHighlightModule,
  ],
  declarations: [SiteSelectComponent],
  exports: [SiteSelectComponent],
})
export class SharedSitesUiModule {}
