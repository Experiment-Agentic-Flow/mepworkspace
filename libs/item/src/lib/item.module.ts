
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { AuthguardService } from '@hcworkspace/authenticate';
import { ItemComponent } from './containers/item/item.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { DevExtremeModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { SeedsystemsComponent } from './components/seedsystems/seedsystems.component';
import { MaterialModule} from '@hcworkspace/material';
 

export const itemRoutes: Route[] = [
  { path: '', component: ItemComponent, canActivate: [AuthguardService] }
];


@NgModule({
  imports: [CommonModule, 
    RouterModule, 
    //StoreModule.forFeature('item', itemReducer,
    //{ initialState: itemInitialState }),
    //EffectsModule.forFeature([ItemEffects]),
    DevExtremeModule, 
    NgSelectModule, FormsModule, MaterialModule],   
  declarations: [ItemComponent, SeedsystemsComponent]

})

export class ItemModule {}
