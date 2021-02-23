/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { MsdsServiceMock } from './msds.service.mock';
import { MsdsService } from './msds.service';
import { Entity } from '../util/element-model';
import { HttpClient } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Observable, of } from 'rxjs';

describe('MsdsService', () => {
  let service: MsdsService;
  let client: HttpClient;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        {
          provide: 'msdsApiUrl',
          useValue: 'apiUrl'
        }
      ]
    });
    service = TestBed.inject(MsdsService);
    client = TestBed.inject(HttpClient);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getComponents', () => {
    spyOn(client as any, 'get').and.returnValue(of(MsdsServiceMock.entities));

    service.getComponents(['id']).subscribe(result => expect(result.length).toEqual(1));
  });

  it('getComponents returns no values', () => {
    spyOn(client as any, 'get').and.returnValue(of(null));

    service.getComponents(['id']).subscribe(result => expect(result.length).toEqual(0));
  });
});
