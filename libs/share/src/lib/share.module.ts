import { ColorselectorComponent } from './components/colorselector/colorselector.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxPopupModule, DxButtonModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AutoFocusDirective } from './directives/auto-focus/auto-focus.directive';
import { ColorSelectorService } from './services/colorselector.service';
import { SendQuoteComponent } from './components/send-quote/send-quote.component';
import { UniqueQuoteNameValidatorDirective } from './components/send-quote/unique-quote-name.directive';
import { NavigationBreadcrumbsComponent } from './components/navigation-breadcrumbs/navigation-breadcrumbs.component'
import { GridViewComponent } from './components/grid-view/grid-view.component';
import { NavigationSidebarComponent } from './components/navigation-sidebar/navigation-sidebar.component'
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ScrollIntoViewDirective } from './directives/scroll-into-view/scroll-into-view.directive';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    TranslocoModule,
    DxButtonModule,
    DxPopupModule,
    TranslocoLocaleModule.init(),
    FormsModule],
  exports: [
    ColorselectorComponent, AutoFocusDirective, SendQuoteComponent, UniqueQuoteNameValidatorDirective,
    NavigationBreadcrumbsComponent, NavigationSidebarComponent, GridViewComponent
  ],
  declarations: [ColorselectorComponent, AutoFocusDirective, SendQuoteComponent, UniqueQuoteNameValidatorDirective, NavigationBreadcrumbsComponent,
    NavigationSidebarComponent, GridViewComponent, ScrollIntoViewDirective],
  providers: [ColorSelectorService]

})


export class ShareModule { }
