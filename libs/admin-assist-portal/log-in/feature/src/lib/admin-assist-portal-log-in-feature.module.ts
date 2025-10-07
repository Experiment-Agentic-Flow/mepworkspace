import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LogInComponent } from './components/log-in.component';

export const logInFeatureRoutes: Routes = [
  {
    path: '',
    component: LogInComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(logInFeatureRoutes)
  ],
  declarations: [LogInComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminAssistPortalLogInFeatureModule {}
