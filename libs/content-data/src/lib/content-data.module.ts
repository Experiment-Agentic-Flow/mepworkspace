import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SearchComponent } from './components/search/search.component';
import { RouterModule, Route } from '@angular/router';
import { MepAuthGuard } from '@hcworkspace/authenticate';
import { SearchItemComponent } from './containers/search-item/search-item.component';
import { DxFormModule, DxButtonModule } from 'devextreme-angular';

export const searchItemRoutes: Route[] = [
  { path: '', component: SearchItemComponent, canActivate: [MepAuthGuard] }
];

@NgModule({
  imports: [CommonModule,
    DxFormModule,
    DxButtonModule],
  declarations: [SearchComponent, SearchItemComponent]
})
export class ContentDataModule {}
