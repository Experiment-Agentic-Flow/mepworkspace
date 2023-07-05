import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route, RouterModule } from '@angular/router';
import { SearchComponent } from './containers/search/search.component';

export const searchFeatureRoutes: Route[] = [
  {
    path: '',
    component: SearchComponent,
  },
];

@NgModule({
  imports: [CommonModule, RouterModule.forChild(searchFeatureRoutes),],
  declarations: [SearchComponent]
})
export class SxuiSearchFeatureModule {}
