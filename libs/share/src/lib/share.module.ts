import { ColorselectorComponent } from './components/colorselector/colorselector.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxPopupModule, DxButtonModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AutoFocusDirective } from './directives/auto-focus.directive';
import { LocaleAwareFormatterPipe } from './pipes/locale-aware-formatter.pipe';
import { LogPipe } from './pipes/log.pipe';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    DxButtonModule,
    DxPopupModule,
    FormsModule],
  exports: [ColorselectorComponent, AutoFocusDirective, LocaleAwareFormatterPipe, LogPipe],
  declarations: [ColorselectorComponent, AutoFocusDirective, LocaleAwareFormatterPipe, LogPipe]
 
})


export class ShareModule { }
