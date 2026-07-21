import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { TagType } from '@hcworkspace/fabui/shared/tags/models';
import { TagsDataAccessConfig } from '../config/tags.config';
import { TagsService } from './tags.service';

describe('TagsService', () => {
  const corsaApiUrl = 'https://api.test';
  let service: TagsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TagsService, { provide: TagsDataAccessConfig, useValue: { corsaApiUrl } }],
    });

    service = TestBed.inject(TagsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should request tags with query params when provided', () => {
    const emits: string[][] = [];

    service.getTags(TagType.Project, 'bolt', 1, 25).subscribe((tags) => emits.push(tags));

    const req = httpMock.expectOne(
      (request) =>
        request.url === `${corsaApiUrl}/tags` &&
        request.params.get('type') === TagType.Project &&
        request.params.get('query') === 'bolt' &&
        request.params.get('pageIndex') === '1' &&
        request.params.get('pageSize') === '25'
    );
    expect(req.request.method).toBe('GET');

    req.flush(['bolt', 'bolt-m12']);

    expect(emits[0]).toEqual(['bolt', 'bolt-m12']);
  });

  it('should request tags without optional params when not provided', () => {
    const emits: string[][] = [];

    service.getTags(TagType.WorkPackage).subscribe((tags) => emits.push(tags));

    const req = httpMock.expectOne(
      (request) =>
        request.url === `${corsaApiUrl}/tags` &&
        request.params.get('type') === TagType.WorkPackage &&
        request.params.keys().length === 1
    );
    expect(req.request.method).toBe('GET');

    req.flush(['pipe']);

    expect(emits[0]).toEqual(['pipe']);
  });
});
