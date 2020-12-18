import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { SiteDetailsComponent } from './components/site-details/site-details.component';
import { TranslocoModule } from '@ngneat/transloco';
import { UtilsCommonModule } from '@hcworkspace/utils-common';

@NgModule({
  imports: [CommonModule, ReactiveFormsModule, TranslocoModule, UtilsCommonModule],
  declarations: [SiteDetailsComponent],
  exports: [SiteDetailsComponent]
})
export class SharedSitesUiModule {}
