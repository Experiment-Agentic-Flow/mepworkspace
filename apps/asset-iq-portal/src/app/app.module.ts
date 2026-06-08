
import { AssetIqPortalHomeFeatureModule} from "@hcworkspace/asset-iq-portal/home/feature";
import { AppComponent } from './app.component';
import { NgModule } from "@angular/core";

@NgModule({
  declarations: [AppComponent],
  providers: [],
  imports: [
    AssetIqPortalHomeFeatureModule
  ],
   bootstrap: [AppComponent],
})
export class AppModule {}