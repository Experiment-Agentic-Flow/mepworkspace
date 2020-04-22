/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { reducerUserInfo } from './shared-state.reducer';
import { EffectsModule } from '@ngrx/effects';
import { SEffects } from './shared-state.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature('UserInfo', reducerUserInfo),
    EffectsModule.forFeature([SEffects])
  ]
})
export class SharedStateModule {}
