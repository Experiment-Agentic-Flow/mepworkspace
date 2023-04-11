import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';
import {FmsConnectFeatureModule} from '@hcworkspace/fmsconnect/feature'
import {fmsConfig} from './module-configs/fms-env.config'

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    RouterModule.forRoot([],{ initialNavigation: 'enabledBlocking' }),
    FmsConnectFeatureModule.forRoot(fmsConfig),
  ],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}
