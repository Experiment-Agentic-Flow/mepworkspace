import { ColorselectorComponent } from './components/colorselector/colorselector.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DevExtremeModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';


@NgModule({
  imports: [CommonModule,
    RouterModule, 
    DevExtremeModule,
    FormsModule],
  declarations: [ColorselectorComponent],
  exports: [ColorselectorComponent]
})


export class ShareModule { }
