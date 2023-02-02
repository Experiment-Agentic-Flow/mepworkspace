import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MepCardComponent } from './components/mep-card/mep-card.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule
  ],
  declarations:[
    MepCardComponent
  ],
  exports:[
    MepCardComponent,
  ]
})
export class SharedUserInterfaceMepCardModule {}
