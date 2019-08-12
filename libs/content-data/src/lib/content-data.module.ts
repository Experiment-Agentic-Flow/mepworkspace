import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridModule } from 'devextreme-angular';
import { SearchComponent } from './components/search/search.component';
import { MepAuthGuard } from '@hcworkspace/authenticate';
import { SearchItemComponent } from './containers/search-item/search-item.component';
import { Route } from '@angular/router';
import { DataGridComponent } from './components/data-grid/data-grid.component';
import { DxFormModule, DxButtonModule } from 'devextreme-angular';
import { SearchButtonsComponent } from './components/search-buttons/search-buttons.component';

export const searchItemRoutes: Route[] = [{ path: '', component: SearchItemComponent, canActivate: [MepAuthGuard] }];

@NgModule({
  imports: [CommonModule, DxFormModule, DxButtonModule, DxDataGridModule],
  declarations: [SearchComponent, SearchItemComponent, DataGridComponent, SearchButtonsComponent],
  exports: [SearchComponent, SearchItemComponent, DataGridComponent, SearchButtonsComponent]
})
export class ContentDataModule {}
