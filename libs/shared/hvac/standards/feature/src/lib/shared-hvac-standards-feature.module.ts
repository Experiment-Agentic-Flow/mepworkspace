import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { SharedPlatformProjectsModelModule } from '@hcworkspace/shared/platform/projects/model';
import {
  ProjectsEffects,
  SharedPlatformProjectsDataAccessModule,
} from '@hcworkspace/shared/platform/projects/data-access';
import { EffectsModule } from '@ngrx/effects';
import { UnitConversionService } from './services/unit-conversion.service';
import { PropertiesConfigurationService } from './services/properties-configuration.service';

@NgModule({
    imports: [
        AngularSvgIconModule.forRoot({
            loader: {
                provide: SvgLoader,
                useClass: SvgCustomLoader,
                deps: [HttpClient],
            },
        }),
        SharedPlatformProjectsFeatureModule,
        SharedPlatformProjectsModelModule,
        SharedPlatformProjectsDataAccessModule,
        EffectsModule.forFeature([ProjectsEffects]),

    ],
    providers: [
        DatePipe,
        {
            provide: TRANSLOCO_SCOPE,
            useValue: { scope: featureScopeName, loader: featureScopeLoader },
            multi: true,
        },
        UnitConversionService,
        PropertiesConfigurationService
    ],
})
export class SharedHvacStandardsFeatureModule { }
