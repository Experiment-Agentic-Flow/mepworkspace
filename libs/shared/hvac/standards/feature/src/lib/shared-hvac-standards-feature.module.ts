import { DatePipe } from '@angular/common';
import { NgModule } from '@angular/core';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
    providers: [
        DatePipe,
        {
            provide: TRANSLOCO_SCOPE,
            useFactory: featureScopeFactory,
            multi: true,
        }
    ],
})
export class SharedHvacStandardsFeatureModule { }
