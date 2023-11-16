import { HttpClient } from '@angular/common/http';
import { CUSTOM_ELEMENTS_SCHEMA, ModuleWithProviders, NgModule } from '@angular/core';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { AssembliesComponent } from './containers/assemblies/assemblies.component';
import { AssembliesGuard } from './services/assemblies.guard';
import { AssemblyItemsUpdateMonitor } from './services/assembly-items-update-monitor';
import { featureScopeFactory } from './transloco.scope';
import { AssemblyBuilderComponent } from './containers/assembly-builder/assembly-builder.component';

@NgModule({
  imports: [
    AssembliesComponent,
    AssemblyBuilderComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SharedAssembliesFeatureModule {}