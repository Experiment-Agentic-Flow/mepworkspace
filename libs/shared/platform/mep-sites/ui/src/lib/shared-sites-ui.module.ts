import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslocoModule } from '@ngneat/transloco';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SiteSelectComponent } from './shared/site-select/site-select.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { SharedUserInterfaceDirectivesModule } from '@hcworkspace/shared/user-interface/directives';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    SharedLegacyUtilsCommonModule,
    SharedLegacyUiModule,
    NgSelectModule,
    SharedUserInterfaceDirectivesModule,
  ],
  declarations: [SiteSelectComponent],
  exports: [SiteSelectComponent],
})
export class SharedSitesUiModule { }
