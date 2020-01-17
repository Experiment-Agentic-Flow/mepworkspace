import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule, MatFormFieldModule, MatInputModule, MatCardModule } from '@angular/material';

import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import {MatCheckboxModule} from '@angular/material/checkbox';
import { RouterModule } from '@angular/router';
import { ProdesignSpdFormComponent } from '../../../../../libs/designsuite-libraries/src/lib/prodesign-spd-form/prodesign-spd-form.component';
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
    
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
    MatCardModule, 
    NgbModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}


/*

import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule, MatFormFieldModule, MatInputModule, MatCardModule } from '@angular/material';
import { MaterialFormsComponent, DesignSuiteFormBuilderModule } from '@hcworkspace/design-suite/form-builder';

import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import {MatCheckboxModule} from '@angular/material/checkbox';
import localeNl from '@angular/common/locales/nl';
import localeNlExtra from '@angular/common/locales/extra/nl';

import { registerLocaleData } from '@angular/common';

// the second parameter 'nlcd' is optional
registerLocaleData(localeNl, 'nl');
registerLocaleData(localeNl, 'nl', localeNlExtra);

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule, 
     RouterModule.forRoot([
       {
         path: 'SPD',
         component: MaterialFormsComponent,
         pathMatch: 'full'
       },
       {
         path: '',
         component: MaterialFormsComponent,
         pathMatch: 'full'
       }
     ]),
    
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
    DesignSuiteFormBuilderModule, 
    MatCardModule, 
    NgbModule,
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}
*/