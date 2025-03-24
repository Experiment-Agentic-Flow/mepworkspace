import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MepNoDataPlaceholderComponent } from './components/mep-no-data-placeholder/mep-no-data-placeholder.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule
  ],
  declarations:[
    MepNoDataPlaceholderComponent
  ],
  exports:[
    MepNoDataPlaceholderComponent,
  ]
})
export class SharedUserInterfaceMepNoDataPlaceholderModule {}
