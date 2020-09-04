import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationBreadcrumbsComponent } from './components/navigation/breadcrumbs/navigation-breadcrumbs.component';

@NgModule({
  imports: [CommonModule],
  exports: [NavigationBreadcrumbsComponent],
  declarations: [NavigationBreadcrumbsComponent],
  entryComponents: [NavigationBreadcrumbsComponent]
})
export class SharedUiModule {}
