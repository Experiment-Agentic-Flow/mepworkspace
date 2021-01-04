import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SiteDetailsComponent } from './components/site-details/site-details.component';
import { TranslocoModule } from '@ngneat/transloco';
import { CountrySelectComponent } from './shared/country-select/country-select.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgOptionHighlightModule } from '@ng-select/ng-option-highlight';
import { UtilsCommonModule } from '@hcworkspace/utils-common';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    NgSelectModule,
    NgOptionHighlightModule,
    UtilsCommonModule
  ],
  declarations: [SiteDetailsComponent, CountrySelectComponent],
  exports: [SiteDetailsComponent, CountrySelectComponent]
})
export class SharedSitesUiModule {}
