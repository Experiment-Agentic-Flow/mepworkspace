import { ColorselectorComponent } from './components/colorselector/colorselector.component';
import { MaterialinstallComponent } from './components/materialinstall/materialinstall.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DevExtremeModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { PicklistselectorComponent } from './components/picklistselector/picklistselector.component';
import { LocaleAwareFormatterPipe } from './pipes/locale-aware-formatter.pipe';

@NgModule({
  imports: [CommonModule,
    RouterModule, 
    DevExtremeModule,
    FormsModule],
  declarations: [ColorselectorComponent, MaterialinstallComponent, PicklistselectorComponent, LocaleAwareFormatterPipe],
  exports: [ColorselectorComponent, MaterialinstallComponent, PicklistselectorComponent, LocaleAwareFormatterPipe]
})


export class ShareModule { }
