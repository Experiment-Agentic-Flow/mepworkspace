import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SysqueTextButtonComponent } from '.';
import { DxButtonModule } from 'devextreme-angular';

@NgModule({
  declarations: [SysqueTextButtonComponent],
  imports: [CommonModule, DxButtonModule],
  exports: [SysqueTextButtonComponent],
})
export class SysqueTextButtonModule {}
