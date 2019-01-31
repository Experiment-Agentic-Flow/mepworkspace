import { ColorselectorComponent } from './components/colorselector/colorselector.component';
import { MaterialinstallComponent } from './components/materialinstall/materialinstall.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DevExtremeModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { RouterModule, Route } from '@angular/router';

@NgModule({
  imports: [CommonModule,
    RouterModule, 
    //StoreModule.forFeature('configurematerial', configureReducer,
    //{ initialState: configureMaterialInitialState }),
    //EffectsModule.forFeature([ConfigureEffects]),
    DevExtremeModule,
    FormsModule],
  declarations: [ColorselectorComponent, MaterialinstallComponent],
  exports: [ColorselectorComponent, MaterialinstallComponent]
})


export class ShareModule { }
