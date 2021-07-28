/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HttpClient, HttpHandler } from '@angular/common/http';
import { Directive } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { HangersProgressConfigurator } from '../progress/hangers-progress-configurator';

import { HangersConfigService } from './hangers-config.service';
import { HttpService } from './http.service';

describe('HangersConfigService', () => {
  beforeEach(() => TestBed.configureTestingModule({
      providers: [
        HttpHandler,
        HttpClient,
        HttpService,
      ]
    }));

  it('should be created', () => {
    const service: HangersConfigService = TestBed.inject(HangersConfigService);
    expect(service).toBeTruthy();
  });
});
