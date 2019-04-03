import { ColorselectorComponent } from './components/colorselector/colorselector.component';
import { MaterialinstallComponent } from './components/materialinstall/materialinstall.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DevExtremeModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { PicklistselectorComponent } from './components/picklistselector/picklistselector.component';
import { AutoFocusDirective } from './directives/auto-focus.directive';

@NgModule({
  imports: [CommonModule,
    RouterModule, 
    DevExtremeModule,
    FormsModule],
  declarations: [ColorselectorComponent, MaterialinstallComponent, PicklistselectorComponent, AutoFocusDirective],
  exports: [ColorselectorComponent, MaterialinstallComponent, PicklistselectorComponent, AutoFocusDirective]
})


export class ShareModule { }
