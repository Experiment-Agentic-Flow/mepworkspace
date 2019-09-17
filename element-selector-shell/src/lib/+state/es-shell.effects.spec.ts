/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ESEffects } from './es-shell.effects';
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { UtilsService } from 'libs/es/util/src/lib/utils-service';

describe('ESEfects', () => {
  let esEffects: ESEffects;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        EffectsModule.forRoot([]),
        StoreModule.forRoot({})
      ],
      providers: [ESEffects, UtilsService]
    });
    esEffects = TestBed.get(ESEffects);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should be created', () => {
    expect(esEffects).toBeTruthy();
  });
});
