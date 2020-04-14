import { ColorselectorComponent } from './components/colorselector/colorselector.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxPopupModule, DxButtonModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AutoFocusDirective } from './directives/auto-focus.directive';
import { TranslocoModule } from '@ngneat/transloco';
import { ColorSelectorService } from './services/colorselector.service';
import { SendQuoteComponent } from './components/send-quote/send-quote.component';
import { UniqueQuoteNameValidatorDirective } from './components/send-quote/unique-quote-name.directive';
import { NavigationBreadcrumbsComponent } from './components/navigation-breadcrumbs/navigation-breadcrumbs.component'
import { NavigationSidebarComponent } from './components/navigation-sidebar/navigation-sidebar.component';
import { ItemListComponent } from './components/item-list/item-list.component';
import { ItemListCardComponent } from './components/item-list/list-card/list-card.component';
 
@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    TranslocoModule,
    DxButtonModule,
    DxPopupModule,
    FormsModule],
  exports: [
    ColorselectorComponent, AutoFocusDirective, SendQuoteComponent, UniqueQuoteNameValidatorDirective, 
    NavigationBreadcrumbsComponent, NavigationSidebarComponent, ItemListComponent, ItemListCardComponent
  ],
  declarations: [ColorselectorComponent, AutoFocusDirective, SendQuoteComponent, UniqueQuoteNameValidatorDirective, NavigationBreadcrumbsComponent, 
    NavigationSidebarComponent, ItemListComponent, ItemListCardComponent],
  providers: [ColorSelectorService]

})


export class ShareModule { }
