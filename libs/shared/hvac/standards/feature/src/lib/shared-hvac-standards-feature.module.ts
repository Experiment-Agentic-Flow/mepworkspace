import { DatePipe } from '@angular/common';
import { NgModule } from '@angular/core';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

@NgModule({
    providers: [
        DatePipe,
        {
            provide: TRANSLOCO_SCOPE,
            useValue: { scope: featureScopeName, loader: featureScopeLoader },
            multi: true,
        }
    ],
})
export class SharedHvacStandardsFeatureModule { }
