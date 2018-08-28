import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { DevExtremeModule } from 'devextreme-angular';
import { AppComponent } from './app.component';
import { NxModule } from '@nrwl/nx';
import { RouterModule } from '@angular/router';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthenticateModule } from '@hcworkspace/authenticate';
import { AppRoutingModule } from './app-routing.module';
import { ByeworldComponent } from './byeworld/byeworld.component';
 
 
@NgModule({
  declarations: [AppComponent, ByeworldComponent],
  imports: [
    BrowserModule,
    HttpClientModule,
    DevExtremeModule,
    NxModule.forRoot(),
    //RouterModule.forRoot([], { initialNavigation: 'enabled' }),
    AppRoutingModule,
    AuthenticateModule
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
