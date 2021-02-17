import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SiteDetailsComponent } from './components/site-details/site-details.component';
import { TranslocoModule } from '@ngneat/transloco';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { SharedUiModule } from '@hcworkspace/shared/ui';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    UtilsCommonModule,
    SharedUiModule
  ],
  declarations: [SiteDetailsComponent],
  exports: [SiteDetailsComponent]
})
export class SharedSitesUiModule {}
