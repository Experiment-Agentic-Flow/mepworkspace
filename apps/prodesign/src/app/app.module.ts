import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { ProdesignSpdFormComponent } from '../../../../libs/designsuite-libraries/src/lib/prodesign-spd-form/prodesign-spd-form.component';
import { AppComponent } from './app.component';

@NgModule({
  declarations: [AppComponent,ProdesignSpdFormComponent],
  imports: [
    BrowserModule, 
     RouterModule.forRoot([
       {
         path: 'SPD',
         component: ProdesignSpdFormComponent,
         pathMatch: 'full'
       },
       {
         path: '',
         component: ProdesignSpdFormComponent,
         pathMatch: 'full'
       }
     ]),
    ReactiveFormsModule, 
    NgbModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}
