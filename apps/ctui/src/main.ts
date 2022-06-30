import { AssetManager } from '@trimble-creator/creator-craft-table';
import { enableProdMode } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { AppModule } from './app/app.module';
import { environment } from './environments/environment';

if (environment.production) {
  enableProdMode();
}

AssetManager.build().then(assetManager => {
  window["assetManager"] = assetManager;
  console.log(assetManager);

  platformBrowserDynamic()
  .bootstrapModule(AppModule)
  .catch((err) => console.error(err));
});
