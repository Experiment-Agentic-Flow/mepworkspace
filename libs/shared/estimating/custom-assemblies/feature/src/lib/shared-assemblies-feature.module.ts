import { HttpClient } from '@angular/common/http';
import { CUSTOM_ELEMENTS_SCHEMA, ModuleWithProviders, NgModule } from '@angular/core';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { AssembliesComponent } from './containers/assemblies/assemblies.component';
import { AssembliesGuard } from './services/assemblies.guard';
import { AssemblyItemsUpdateMonitor } from './services/assembly-items-update-monitor';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    AssembliesComponent,
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
         deps: [HttpClient],
      },
    }),
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    AssembliesGuard,
    AssemblyItemsUpdateMonitor,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SharedAssembliesFeatureModule {}
