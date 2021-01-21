import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';

import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';
import { AppRoutingModule } from './app-routing.module';
import { PurchaseOrdersComponent } from './purchase-orders/purchase-orders.component';
import { BomComponent } from './bom/bom.component';

@NgModule({
  declarations: [
    AppComponent,
    PurchaseOrdersComponent,
    BomComponent
  ],
  imports: [
    BrowserModule, 
    // RouterModule.forRoot([], { 
    //   initialNavigation: 'enabled' 
    // }),
    AppRoutingModule
  ],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}
