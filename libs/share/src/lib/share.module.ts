import { ColorselectorComponent } from './components/colorselector/colorselector.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxPopupModule, DxButtonModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AutoFocusDirective } from './directives/auto-focus.directive';
import { ColorSelectorService } from './services/colorselector.service';
import { SendQuoteComponent } from './components/send-quote/send-quote.component';
import { UniqueQuoteNameValidatorDirective } from './components/send-quote/unique-quote-name.directive';
import { NavigationBreadcrumbsComponent } from './components/navigation-breadcrumbs/navigation-breadcrumbs.component'
import { NavigationSidebarComponent } from './components/navigation-sidebar/navigation-sidebar.component'
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
 
@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    DxButtonModule,
    DxPopupModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    FormsModule],
  exports: [ColorselectorComponent, AutoFocusDirective, SendQuoteComponent, UniqueQuoteNameValidatorDirective, NavigationBreadcrumbsComponent, NavigationSidebarComponent],
  declarations: [ColorselectorComponent, AutoFocusDirective, SendQuoteComponent, UniqueQuoteNameValidatorDirective, NavigationBreadcrumbsComponent, NavigationSidebarComponent],
  providers: [ColorSelectorService]

})


export class ShareModule { }
