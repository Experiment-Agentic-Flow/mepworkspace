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

    it('should inject an OR group of modelid conditions when multiple comma-separated model IDs are present', (done) => {
      http.get(SEARCH_URL, { params: { modelid: 'model-1,model-2' } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      expect(req.request.body.search.filters.conditions).toEqual(
        expect.arrayContaining([
          {
            group: 'OR',
            conditions: [
              { field: 'modelid', operator: 'eq', values: ['model-1'] },
              { field: 'modelid', operator: 'eq', values: ['model-2'] },
            ],
          },
        ])
      );
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should inject a single eq condition when only one model ID is provided without commas', (done) => {
      http.get(SEARCH_URL, { params: { modelid: 'solo-model' } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.method === 'POST');
      const conditions = req.request.body.search.filters.conditions;
      expect(conditions).toEqual(
        expect.arrayContaining([{ field: 'modelid', operator: 'eq', values: ['solo-model'] }])
      );
      // No OR group for a single model ID
      expect(conditions.some((c: unknown) => typeof c === 'object' && c !== null && 'group' in c)).toBe(false);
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

    it('should include multi-level grouping with the outer DX field plus remaining BOM identity fields', (done) => {
      const group = JSON.stringify([{ selector: 'domain' }]);
      http.get(SEARCH_URL, { params: { group } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      expect(req.request.body.grouping).toEqual({
        groupBy: [
          { field: 'domain' },
          { field: 'productname' },
          { field: 'category' },
          { field: 'familyname' },
          { field: 'parttype' },
          { field: 'size' },
        ],
        aggregations: [
          { function: 'count', alias: 'partId_count' },
          { function: 'sum', field: 'length', alias: 'length_sum' },
          { function: 'sum', field: 'weight', alias: 'weight_sum' },
        ],
        includeItems: false,
      });
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should override pagination to pageSize 500 for DX grouped requests', (done) => {
      const group = JSON.stringify([{ selector: 'domain' }]);
      http.get(SEARCH_URL, { params: { group, skip: '20', take: '10' } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      expect(req.request.body.pagination).toEqual({ pageIndex: 0, pageSize: 500 });
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should map camelCase productName selector to lowercase productname Corsa field', (done) => {
      const group = JSON.stringify([{ selector: 'productName' }]);
      http.get(SEARCH_URL, { params: { group } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      expect(req.request.body.grouping.groupBy[0]).toEqual({ field: 'productname' });
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should map camelCase partType selector to lowercase parttype Corsa field', (done) => {
      const group = JSON.stringify([{ selector: 'partType' }]);
      http.get(SEARCH_URL, { params: { group } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      expect(req.request.body.grouping.groupBy[0]).toEqual({ field: 'parttype' });
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should exclude the outer Corsa field from BOM sub-group levels to prevent duplicate fields', (done) => {
      const group = JSON.stringify([{ selector: 'category' }]);
      http.get(SEARCH_URL, { params: { group } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      const groupByFields = req.request.body.grouping.groupBy.map((g: { field: string }) => g.field);
      // 'category' must appear exactly once — as the outer field, not duplicated in sub-levels
      expect(groupByFields.filter((f: string) => f === 'category')).toHaveLength(1);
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
      // DX grouping wins: multi-level groupBy, not the flat 6-field BOM groupBy
      expect(req.request.body.grouping.groupBy).toEqual([
        { field: 'domain' },
        { field: 'productname' },
        { field: 'category' },
        { field: 'familyname' },
        { field: 'parttype' },
        { field: 'size' },
      ]);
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
        // count reflects number of leaf sub-groups (BOM line items), not raw itemCount
        expect(res.data).toEqual([{ key: 'Mechanical', count: 1, items: null, summary: [5, 100, 50] }]);
        expect(res.totalCount).toBe(1);
        done();
      });
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      req.flush({
        data: [
          {
            groupKey: [
              { field: 'domain', value: 'Mechanical' },
              { field: 'productname', value: 'Steel Pipe' },
              { field: 'category', value: 'Pipe' },
              { field: 'familyname', value: 'Round' },
              { field: 'parttype', value: 'Standard' },
              { field: 'size', value: '2in' },
            ],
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
        data: [
          {
            groupKey: [
              { field: 'domain', value: 'Piping' },
              { field: 'productname', value: 'X' },
              { field: 'category', value: 'Y' },
              { field: 'familyname', value: 'Z' },
              { field: 'parttype', value: 'A' },
              { field: 'size', value: 'B' },
            ],
            itemCount: 2,
            aggregations: [],
          },
        ],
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
        // JSON.stringify per segment so null and '' produce distinct tokens
        expect(res.data[0].id).toBe('"Steel Pipe"\0"Mechanical"\0"Pipe"\0"Round"\0"Standard"\0"2in"');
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

    it('should produce distinct ids for BOM items where one field is null versus empty string', (done) => {
      http.get(SEARCH_URL, { params: { bomgrouped: 'true' } }).subscribe((res: any) => {
        const [first, second] = res.data as Array<{ id: string }>;
        expect(first.id).not.toBe(second.id);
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
              { field: 'size', value: null },
            ],
            itemCount: 1,
            aggregations: [],
          },
          {
            groupKey: [
              { field: 'productname', value: 'X' },
              { field: 'domain', value: 'Y' },
              { field: 'category', value: 'Z' },
              { field: 'familyname', value: 'A' },
              { field: 'parttype', value: 'B' },
              { field: 'size', value: '' },
            ],
            itemCount: 1,
            aggregations: [],
          },
        ],
        pagination: { totalItems: 2 },
      });
    });

    it('should merge within-page BOM groups with identical 6-field keys by summing itemCount', (done) => {
      http.get(SEARCH_URL, { params: { bomgrouped: 'true' } }).subscribe((res: any) => {
        expect(res.data).toHaveLength(1);
        expect(res.data[0].quantity).toBe(5); // 2 + 3
        done();
      });
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      const groupKey = [
        { field: 'productname', value: 'Steel Pipe' },
        { field: 'domain', value: 'Mechanical' },
        { field: 'category', value: 'Pipe' },
        { field: 'familyname', value: 'Round' },
        { field: 'parttype', value: 'Standard' },
        { field: 'size', value: '2in' },
      ];
      req.flush({
        data: [
          { groupKey, itemCount: 2, aggregations: [] },
          { groupKey, itemCount: 3, aggregations: [] },
        ],
        pagination: { totalItems: 2 },
      });
    });

    it('should count leaf sub-groups per outer key as the DX group item count', (done) => {
      const group = JSON.stringify([{ selector: 'domain' }]);
      http.get(SEARCH_URL, { params: { group } }).subscribe((res: any) => {
        expect(res.data).toHaveLength(1);
        expect(res.data[0].count).toBe(2); // 2 leaf groups = 2 BOM line items
        done();
      });
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      req.flush({
        data: [
          {
            groupKey: [
              { field: 'domain', value: 'Mechanical' },
              { field: 'productname', value: 'Pipe A' },
              { field: 'category', value: 'Pipe' },
              { field: 'familyname', value: 'Round' },
              { field: 'parttype', value: 'Standard' },
              { field: 'size', value: '2in' },
            ],
            itemCount: 3,
            aggregations: [],
          },
          {
            groupKey: [
              { field: 'domain', value: 'Mechanical' },
              { field: 'productname', value: 'Pipe B' },
              { field: 'category', value: 'Pipe' },
              { field: 'familyname', value: 'Square' },
              { field: 'parttype', value: 'Special' },
              { field: 'size', value: '4in' },
            ],
            itemCount: 5,
            aggregations: [],
          },
        ],
        pagination: { totalItems: 2 },
      });
    });

    it('should slice outer DX group results using the original skip and take', (done) => {
      const group = JSON.stringify([{ selector: 'domain' }]);
      // DX requests the second page of outer groups: skip 1, take 1
      http.get(SEARCH_URL, { params: { group, skip: '1', take: '1' } }).subscribe((res: any) => {
        expect(res.data).toHaveLength(1);
        expect(res.data[0].key).toBe('Electrical');
        expect(res.totalCount).toBe(2); // 2 distinct outer keys total
        done();
      });
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      req.flush({
        data: [
          {
            groupKey: [
              { field: 'domain', value: 'Mechanical' },
              { field: 'productname', value: 'Pipe' },
              { field: 'category', value: 'C' },
              { field: 'familyname', value: 'F' },
              { field: 'parttype', value: 'T' },
              { field: 'size', value: 'S' },
            ],
            itemCount: 2,
            aggregations: [],
          },
          {
            groupKey: [
              { field: 'domain', value: 'Electrical' },
              { field: 'productname', value: 'Wire' },
              { field: 'category', value: 'C' },
              { field: 'familyname', value: 'F' },
              { field: 'parttype', value: 'T' },
              { field: 'size', value: 'S' },
            ],
            itemCount: 1,
            aggregations: [],
          },
        ],
        pagination: { totalItems: 2 },
      });
    });
  });

  // ─── Dynamic BOM group fields (bomgroupfields param) ─────────────────────────

  describe('dynamic BOM group fields (bomgroupfields)', () => {
    it('should use bomgroupfields param as BOM groupBy when present in isBomGrouped mode', (done) => {
      http
        .get(SEARCH_URL, { params: { bomgrouped: 'true', bomgroupfields: 'productname,domain,size' } })
        .subscribe(() => done());
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      expect(req.request.body.grouping.groupBy).toEqual([
        { field: 'productname' },
        { field: 'domain' },
        { field: 'size' },
      ]);
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should fall back to default BOM_PART_GROUP_FIELDS when bomgroupfields is absent', (done) => {
      http.get(SEARCH_URL, { params: { bomgrouped: 'true' } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      const groupByFields = req.request.body.grouping.groupBy.map((g: { field: string }) => g.field);
      expect(groupByFields).toEqual(['productname', 'domain', 'category', 'familyname', 'parttype', 'size']);
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should use bomgroupfields for DX grouped sub-levels when present', (done) => {
      const group = JSON.stringify([{ selector: 'domain' }]);
      http.get(SEARCH_URL, { params: { group, bomgroupfields: 'productname,domain,size' } }).subscribe(() => done());
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      // domain is the outer field; remaining bomgroupfields minus domain = productname, size
      expect(req.request.body.grouping.groupBy).toEqual([
        { field: 'domain' },
        { field: 'productname' },
        { field: 'size' },
      ]);
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });

    it('should build BOM item id using dynamic bomgroupfields subset', (done) => {
      http
        .get(SEARCH_URL, { params: { bomgrouped: 'true', bomgroupfields: 'productname,domain' } })
        .subscribe((res: any) => {
          // Only productname and domain segments in id, not the full 6-field default
          expect(res.data[0].id).toBe('"Steel Pipe"\0"Mechanical"');
          done();
        });
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      req.flush({
        data: [
          {
            groupKey: [
              { field: 'productname', value: 'Steel Pipe' },
              { field: 'domain', value: 'Mechanical' },
            ],
            itemCount: 2,
            aggregations: [],
          },
        ],
        pagination: { totalItems: 1 },
      });
    });

    it('should strip bomgroupfields from the POST request params', (done) => {
      http
        .get(SEARCH_URL, { params: { bomgrouped: 'true', bomgroupfields: 'productname,domain' } })
        .subscribe(() => done());
      const req = httpMock.expectOne((r) => r.url === `${SEARCH_URL}/grouped`);
      expect(req.request.params.has('bomgroupfields')).toBe(false);
      req.flush({ data: [], pagination: { totalItems: 0 } });
    });
  });
});
