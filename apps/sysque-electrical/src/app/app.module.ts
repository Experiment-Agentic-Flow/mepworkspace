import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';
import { appRoutes } from './app.routes';
import { StoreModule } from '@ngrx/store';
import * as fromToolBeltReducer from './+state/tool-belt.reducer';
import { EffectsModule } from '@ngrx/effects';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { ToolbeltEffects } from './+state/toolbelt-effects';
import { SysqueToolbeltFeatureModule } from '@hcworkspace/sysque/toolbelt/feature';
import { SysqueToolbeltDataAccessModule } from '../../../../libs/sysque/toolbelt/data-access/src';
import { AppShellComponent } from 'libs/sysque/shared/ui/src/lib/components/app-shell/app-shell.component';

@NgModule({
  declarations: [AppComponent, AppShellComponent],
  imports: [
      BrowserModule, 
      RouterModule.forRoot(appRoutes), 
      StoreModule.forRoot( ),
      EffectsModule.forRoot([]),
      StoreModule.forFeature(fromToolBeltReducer.toolBeltFeatureKey, fromToolBeltReducer.toolbeltReducer),
      EffectsModule.forFeature([ToolbeltEffects]),
      StoreDevtoolsModule.instrument({ maxAge: 25 }),
      SysqueToolbeltFeatureModule,
      SysqueToolbeltDataAccessModule
      ],

  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}
