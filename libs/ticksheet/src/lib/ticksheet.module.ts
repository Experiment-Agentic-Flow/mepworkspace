import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffTicksheetComponent } from './components/takeoff-ticksheet/takeoff-ticksheet.component';
import { DetachedTicksheetComponent } from './components/detached-ticksheet/detached-ticksheet.component';
@NgModule({
  imports: [CommonModule],
  declarations: [TakeoffTicksheetComponent, DetachedTicksheetComponent],
  exports: [TakeoffTicksheetComponent]
})
export class TicksheetModule {}
