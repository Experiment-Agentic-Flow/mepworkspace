import { NgModule } from '@angular/core';
import { RouterModule, Route } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SingleLineDiagramComponent } from './components/singlelinediagram/singlelinediagram.component';

export const singleLineDiagramRoutes: Route[] = [
  {
    path: '',
    // canActivate: [MepAuthenticateGuard],
    // canDeactivate: [CanDeactivateGuard],
    component: SingleLineDiagramComponent,
    // resolve: {
    //   SummaryResolverService,
    // },
  },
];
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(singleLineDiagramRoutes),
    FormsModule
  ],
  declarations: [SingleLineDiagramComponent],
  exports: [SingleLineDiagramComponent]
})
export class ElectricaldomainSinglelinediagramFeatureModule {}
