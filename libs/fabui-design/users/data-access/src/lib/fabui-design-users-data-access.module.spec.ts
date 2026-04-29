import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';

import { FabuiUsersDataAccessModule } from './fabui-design-users-data-access.module';
import { UsersDataAccessConfig } from './config/users.config';

describe('FabuiUsersDataAccessModule', () => {
  it('provides UsersDataAccessConfig via forRoot', () => {
    const config = new UsersDataAccessConfig();
    config.apiUrl = 'https://example.test/api';

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), FabuiUsersDataAccessModule.forRoot(config)],
    });

    expect(TestBed.inject(UsersDataAccessConfig)).toBe(config);
  });

  it('returns module metadata with provider from forRoot', () => {
    const config = new UsersDataAccessConfig();

    const moduleWithProviders = FabuiUsersDataAccessModule.forRoot(config);

    expect(moduleWithProviders.ngModule).toBe(FabuiUsersDataAccessModule);
    expect(moduleWithProviders.providers).toEqual([{ provide: UsersDataAccessConfig, useValue: config }]);
  });
});
