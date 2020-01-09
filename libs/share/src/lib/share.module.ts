import { ColorselectorComponent } from './components/colorselector/colorselector.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxPopupModule, DxButtonModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AutoFocusDirective } from './directives/auto-focus.directive';
import { ColorSelectorService } from './services/colorselector.service';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    DxButtonModule,
    DxPopupModule,
    FormsModule],
  exports: [ColorselectorComponent, AutoFocusDirective],
  declarations: [ColorselectorComponent, AutoFocusDirective],
  providers: [ColorSelectorService]

})


export class ShareModule { }
