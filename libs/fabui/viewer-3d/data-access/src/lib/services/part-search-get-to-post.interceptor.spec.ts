import { HTTP_INTERCEPTORS, HttpClient, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { PartSearchGetToPostInterceptor } from './part-search-get-to-post.interceptor';

const BASE = 'https://corsa.example.com/api';
const SEARCH_URL = `${BASE}/part/search`;

describe('PartSearchGetToPostInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        { provide: HTTP_INTERCEPTORS, useClass: PartSearchGetToPostInterceptor, multi: true },
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  // ─── Pass-through ────────────────────────────────────────────────────────────

  describe('pass-through', () => {
    it('should pass through non-GET requests to /part/search unchanged', (done) => {
      http.post(SEARCH_URL, {}).subscribe(() => done());
      const req = httpMock.expectOne(SEARCH_URL);
      expect(req.request.method).toBe('POST');
      req.flush({});
    });

    it('should pass through GET requests that do not end with /part/search', (done) => {
      const url = `${BASE}/other/endpoint`;
      http.get(url).subscribe(() => done());
      const req = httpMock.expectOne(url);
      expect(req.request.method).toBe('GET');
      req.flush({});
    });
  });

  // ─── Request rewriting ───────────────────────────────────────────────────────

  describe('request rewriting', () => {
    it('should rewrite GET /part/search to POST with default pagination when no params given', (done) => {
      http.get(SEARCH_URL).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST' && r.url === SEARCH_URL);
      expect(req.request.body.pagination).toEqual({ pageIndex: 0, pageSize: 20 });
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should compute pagination from skip and take params', (done) => {
      http.get(SEARCH_URL, { params: { skip: '20', take: '10' } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.body.pagination).toEqual({ pageIndex: 2, pageSize: 10 });
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should fall back to default pagination when take is 0', (done) => {
      http.get(SEARCH_URL, { params: { skip: '0', take: '0' } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.body.pagination).toEqual({ pageIndex: 0, pageSize: 20 });
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should clear all query params on the rewritten POST request', (done) => {
      http.get(SEARCH_URL, { params: { skip: '0', take: '20' } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.params.keys()).toHaveLength(0);
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should map sort param to Corsa ascending sort format', (done) => {
      const sort = JSON.stringify([{ selector: 'productname', desc: false }]);
      http.get(SEARCH_URL, { params: { sort } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.body.sort).toEqual([{ field: 'productname', order: 'asc' }]);
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should map descending sort correctly', (done) => {
      const sort = JSON.stringify([{ selector: 'size', desc: true }]);
      http.get(SEARCH_URL, { params: { sort } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.body.sort).toEqual([{ field: 'size', order: 'desc' }]);
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should always inject the IFCDISTRIBUTIONPORT exclusion filter', (done) => {
      http.get(SEARCH_URL).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.body.search.filters.conditions).toEqual(
        expect.arrayContaining([{ field: 'objecttype', operator: 'ne', values: ['IFCDISTRIBUTIONPORT'] }])
      );
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should inject projectid scope filter when projectid param is present', (done) => {
      http.get(SEARCH_URL, { params: { projectid: 'proj-1' } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.body.search.filters.conditions).toEqual(
        expect.arrayContaining([{ field: 'projectid', operator: 'eq', values: ['proj-1'] }])
      );
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should inject modelid scope filter when modelid param is present', (done) => {
      http.get(SEARCH_URL, { params: { modelid: 'model-42' } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.body.search.filters.conditions).toEqual(
        expect.arrayContaining([{ field: 'modelid', operator: 'eq', values: ['model-42'] }])
      );
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should omit sort from body when no sort param is given', (done) => {
      http.get(SEARCH_URL).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.body).not.toHaveProperty('sort');
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should omit grouping from body when no group or bomgrouped param is given', (done) => {
      http.get(SEARCH_URL).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.body).not.toHaveProperty('grouping');
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });
  });

  // ─── DX grouped search ───────────────────────────────────────────────────────

  describe('DX grouped search', () => {
    it('should POST to /grouped URL when group param is present', (done) => {
      const group = JSON.stringify([{ selector: 'domain' }]);
      http.get(SEARCH_URL, { params: { group } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      expect(req.request.method).toBe('POST');
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should include grouping with the outermost DX field and PART_AGGREGATIONS', (done) => {
      const group = JSON.stringify([{ selector: 'domain' }]);
      http.get(SEARCH_URL, { params: { group } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      expect(req.request.body.grouping).toEqual({
        groupBy: [{ field: 'domain' }],
        aggregations: [
          { function: 'count', alias: 'partId_count' },
          { function: 'sum', field: 'length', alias: 'length_sum' },
          { function: 'sum', field: 'weight', alias: 'weight_sum' },
        ],
        includeItems: false,
      });
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });
  });

  // ─── BOM grouped search ──────────────────────────────────────────────────────

  describe('BOM grouped search', () => {
    it('should POST to /grouped URL when bomgrouped param is present', (done) => {
      http.get(SEARCH_URL, { params: { bomgrouped: 'true' } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      expect(req.request.method).toBe('POST');
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should use all 6 BOM group fields and BOM aggregations', (done) => {
      http.get(SEARCH_URL, { params: { bomgrouped: 'true' } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      expect(req.request.body.grouping).toEqual({
        groupBy: [
          { field: 'productname' },
          { field: 'domain' },
          { field: 'category' },
          { field: 'familyname' },
          { field: 'parttype' },
          { field: 'size' },
        ],
        aggregations: [
          { function: 'sum', field: 'length', alias: 'length_sum' },
          { function: 'sum', field: 'weight', alias: 'weight_sum' },
        ],
        includeItems: false,
      });
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should suppress bomgrouped when DX group param is also present', (done) => {
      const group = JSON.stringify([{ selector: 'domain' }]);
      http.get(SEARCH_URL, { params: { bomgrouped: 'true', group } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      // DX grouping wins — only one field, not the 6 BOM fields
      expect(req.request.body.grouping.groupBy).toEqual([{ field: 'domain' }]);
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });
  });

  // ─── Filter conversion ───────────────────────────────────────────────────────

  describe('filter conversion', () => {
    it('should convert simple equality filter to Corsa eq condition', (done) => {
      const filter = JSON.stringify(['domain', '=', 'Mechanical']);
      http.get(SEARCH_URL, { params: { filter } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.body.search.filters.conditions).toEqual(
        expect.arrayContaining([{ field: 'domain', operator: 'eq', values: ['Mechanical'] }])
      );
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should convert <> operator to ne', (done) => {
      const filter = JSON.stringify(['status', '<>', 'Archived']);
      http.get(SEARCH_URL, { params: { filter } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.body.search.filters.conditions).toEqual(
        expect.arrayContaining([{ field: 'status', operator: 'ne', values: ['Archived'] }])
      );
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should extract contains filter as keyword and omit from filter conditions', (done) => {
      const filter = JSON.stringify(['productname', 'contains', 'pipe']);
      http.get(SEARCH_URL, { params: { filter } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.body.search.keyword).toEqual({ value: 'pipe', fields: ['productname'] });
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should extract startswith filter as keyword', (done) => {
      const filter = JSON.stringify(['productname', 'startswith', 'P']);
      http.get(SEARCH_URL, { params: { filter } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.body.search.keyword).toEqual({ value: 'P', fields: ['productname'] });
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should convert null equality filter to isNull operator', (done) => {
      const filter = JSON.stringify(['size', '=', null]);
      http.get(SEARCH_URL, { params: { filter } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.body.search.filters.conditions).toEqual(
        expect.arrayContaining([{ field: 'size', operator: 'isNull' }])
      );
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should convert null inequality filter to isNotNull operator', (done) => {
      const filter = JSON.stringify(['size', '<>', null]);
      http.get(SEARCH_URL, { params: { filter } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.body.search.filters.conditions).toEqual(
        expect.arrayContaining([{ field: 'size', operator: 'isNotNull' }])
      );
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should convert empty string equality filter to isEmpty operator', (done) => {
      const filter = JSON.stringify(['size', '=', '']);
      http.get(SEARCH_URL, { params: { filter } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.body.search.filters.conditions).toEqual(
        expect.arrayContaining([{ field: 'size', operator: 'isEmpty' }])
      );
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should convert empty string inequality filter to isNotEmpty operator', (done) => {
      const filter = JSON.stringify(['size', '<>', '']);
      http.get(SEARCH_URL, { params: { filter } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.body.search.filters.conditions).toEqual(
        expect.arrayContaining([{ field: 'size', operator: 'isNotEmpty' }])
      );
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should invert equality operator inside a NOT condition', (done) => {
      const filter = JSON.stringify(['!', ['domain', '=', 'Mechanical']]);
      http.get(SEARCH_URL, { params: { filter } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.body.search.filters.conditions).toEqual(
        expect.arrayContaining([{ field: 'domain', operator: 'ne', values: ['Mechanical'] }])
      );
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should drop a NOT condition whose inner operator cannot be inverted', (done) => {
      // ">" has no inversion defined → dropped; only injected condition remains
      const filter = JSON.stringify(['!', ['length', '>', 0]]);
      http.get(SEARCH_URL, { params: { filter } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.body.search.filters.conditions).toEqual([
        { field: 'objecttype', operator: 'ne', values: ['IFCDISTRIBUTIONPORT'] },
      ]);
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should build a compound AND group from multiple conditions', (done) => {
      const filter = JSON.stringify([['domain', '=', 'Mechanical'], 'and', ['category', '=', 'Pipe']]);
      http.get(SEARCH_URL, { params: { filter } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      const filters = req.request.body.search.filters;
      expect(filters.group).toBe('AND');
      expect(filters.conditions).toEqual(
        expect.arrayContaining([
          { field: 'domain', operator: 'eq', values: ['Mechanical'] },
          { field: 'category', operator: 'eq', values: ['Pipe'] },
        ])
      );
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should build a compound OR group from multiple OR conditions', (done) => {
      const filter = JSON.stringify([['domain', '=', 'Mechanical'], 'or', ['domain', '=', 'Electrical']]);
      http.get(SEARCH_URL, { params: { filter } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      const filters = req.request.body.search.filters;
      // The OR group gets wrapped in an outer AND with the injected conditions
      expect(filters.group).toBe('AND');
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should drop conditions with unsupported operators leaving only injected filter', (done) => {
      const filter = JSON.stringify(['field', 'unsupported', 'value']);
      http.get(SEARCH_URL, { params: { filter } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.body.search.filters.conditions).toEqual([
        { field: 'objecttype', operator: 'ne', values: ['IFCDISTRIBUTIONPORT'] },
      ]);
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });
  });

  // ─── Response transformation ─────────────────────────────────────────────────

  describe('response transformation', () => {
    it('should normalise totalCount from pagination.totalItems in flat response', (done) => {
      http.get(SEARCH_URL).subscribe((res: any) => {
        expect(res.totalCount).toBe(42);
        done();
      });
      const req = httpMock.expectOne((r) => r.method === 'POST');
      req.flush({ data: [{ id: 1 }], pagination: { totalItems: 42 } });
    });

    it('should keep existing totalCount when pagination.totalItems is absent', (done) => {
      http.get(SEARCH_URL).subscribe((res: any) => {
        expect(res.totalCount).toBe(99);
        done();
      });
      const req = httpMock.expectOne((r) => r.method === 'POST');
      req.flush({ data: [], totalCount: 99 });
    });

    it('should transform DX grouped response into DX group format with key, count, items and summary', (done) => {
      const group = JSON.stringify([{ selector: 'domain' }]);
      http.get(SEARCH_URL, { params: { group } }).subscribe((res: any) => {
        expect(res.data).toEqual([{ key: 'Mechanical', count: 5, items: null, summary: [5, 100, 50] }]);
        expect(res.totalCount).toBe(1);
        done();
      });
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      req.flush({
        data: [
          {
            groupKey: [{ field: 'domain', value: 'Mechanical' }],
            itemCount: 5,
            aggregations: [
              { alias: 'partId_count', value: 5 },
              { alias: 'length_sum', value: 100 },
              { alias: 'weight_sum', value: 50 },
            ],
          },
        ],
        pagination: { totalItems: 1 },
      });
    });

    it('should default missing aggregation values to 0 in grouped response', (done) => {
      const group = JSON.stringify([{ selector: 'domain' }]);
      http.get(SEARCH_URL, { params: { group } }).subscribe((res: any) => {
        expect(res.data[0].summary).toEqual([0, 0, 0]);
        done();
      });
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      req.flush({
        data: [{ groupKey: [{ field: 'domain', value: 'Piping' }], itemCount: 2, aggregations: [] }],
        pagination: { totalItems: 1 },
      });
    });

    it('should transform BOM grouped response into BOM format with per-unit averages', (done) => {
      http.get(SEARCH_URL, { params: { bomgrouped: 'true' } }).subscribe((res: any) => {
        expect(res.totalCount).toBe(10);
        const item = res.data[0];
        expect(item.quantity).toBe(3);
        expect(item.data.productName).toBe('Steel Pipe');
        expect(item.data.domain).toBe('Mechanical');
        expect(item.data.length).toBeCloseTo(10); // 30 / 3
        expect(item.data.weight).toBeCloseTo(5); // 15 / 3
        done();
      });
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      req.flush({
        data: [
          {
            groupKey: [
              { field: 'productname', value: 'Steel Pipe' },
              { field: 'domain', value: 'Mechanical' },
              { field: 'category', value: 'Pipe' },
              { field: 'familyname', value: 'Round' },
              { field: 'parttype', value: 'Standard' },
              { field: 'size', value: '2in' },
            ],
            itemCount: 3,
            aggregations: [
              { alias: 'length_sum', value: 30 },
              { alias: 'weight_sum', value: 15 },
            ],
          },
        ],
        pagination: { totalItems: 10 },
      });
    });

    it('should produce zero per-unit averages in BOM response when itemCount is 0', (done) => {
      http.get(SEARCH_URL, { params: { bomgrouped: 'true' } }).subscribe((res: any) => {
        expect(res.data[0].data.length).toBe(0);
        expect(res.data[0].data.weight).toBe(0);
        done();
      });
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      req.flush({
        data: [
          {
            groupKey: [
              { field: 'productname', value: 'X' },
              { field: 'domain', value: 'Y' },
              { field: 'category', value: 'Z' },
              { field: 'familyname', value: 'A' },
              { field: 'parttype', value: 'B' },
              { field: 'size', value: 'C' },
            ],
            itemCount: 0,
            aggregations: [
              { alias: 'length_sum', value: 30 },
              { alias: 'weight_sum', value: 15 },
            ],
          },
        ],
        pagination: { totalItems: 1 },
      });
    });

    it('should build a stable composite id for BOM items from all 6 group key fields', (done) => {
      http.get(SEARCH_URL, { params: { bomgrouped: 'true' } }).subscribe((res: any) => {
        expect(res.data[0].id).toBe(['Steel Pipe', 'Mechanical', 'Pipe', 'Round', 'Standard', '2in'].join('\0'));
        done();
      });
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      req.flush({
        data: [
          {
            groupKey: [
              { field: 'productname', value: 'Steel Pipe' },
              { field: 'domain', value: 'Mechanical' },
              { field: 'category', value: 'Pipe' },
              { field: 'familyname', value: 'Round' },
              { field: 'parttype', value: 'Standard' },
              { field: 'size', value: '2in' },
            ],
            itemCount: 1,
            aggregations: [],
          },
        ],
        pagination: { totalItems: 1 },
      });
    });
  });
});
