import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SiteDetailsComponent } from './components/site-details/site-details.component';
import { TranslocoModule } from '@ngneat/transloco';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { SharedUiModule } from '@hcworkspace/shared/ui';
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
    NgOptionHighlightModule
  ],
  declarations: [SiteDetailsComponent, SiteSelectComponent],
  exports: [SiteDetailsComponent,SiteSelectComponent]
})
export class SharedSitesUiModule {}
