import { NgModule } from '@angular/core';
// KEEP UNUSED IMPORTS, THEY WILL BE NEEDED WHEN AN OVERRIDE IS ACTIVE
import { ADMIN_ASSIST_BASE_URI } from './services/token';

@NgModule({
  providers: [
    // Overrides
    //{ provide: ADMIN_ASSIST_BASE_URI, useValue: 'https://localhost:35360'}
  ],
})
export class AppEndpointModule {}