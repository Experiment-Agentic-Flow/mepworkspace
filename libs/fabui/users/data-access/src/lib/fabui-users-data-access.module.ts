import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { UsersEffects } from './+state/users.effects';
import { UsersFacade } from './+state/users.facade';
import * as fromUsers from './+state/users.reducer';
import { UsersDataAccessConfig } from './config/users.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromUsers.USERS_FEATURE_KEY, fromUsers.usersReducer),
    EffectsModule.forFeature([UsersEffects]),
  ],
  providers: [UsersFacade],
})
export class FabuiUsersDataAccessModule {
  static forRoot(config: UsersDataAccessConfig): ModuleWithProviders<FabuiUsersDataAccessModule> {
    return {
      ngModule: FabuiUsersDataAccessModule,
      providers: [{ provide: UsersDataAccessConfig, useValue: config }],
    };
  }
}
