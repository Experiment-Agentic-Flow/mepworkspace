import { HttpEvent, HttpHandler, HttpInterceptor, HttpParams, HttpRequest, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

/**
 * Fixed aggregations the Corsa grouped-search endpoint always computes for BOM parts.
 * Aggregatable fields (sum/avg/min/max) are limited to: length, weight.
 */
const PART_AGGREGATIONS = [
  { function: 'count', alias: 'partId_count' },
  { function: 'sum', field: 'length', alias: 'length_sum' },
  { function: 'sum', field: 'weight', alias: 'weight_sum' },
] as const;

/**
 * Fixed groupBy fields for BOM quantity computation. Parts sharing all 6
 * values are considered the same line item; itemCount becomes the quantity.
 */
const BOM_PART_GROUP_FIELDS = ['productname', 'domain', 'category', 'familyname', 'parttype', 'size'] as const;

/** Aggregations requested alongside BOM grouped search. */
const BOM_PART_AGGREGATIONS = [
  { function: 'sum', field: 'length', alias: 'length_sum' },
  { function: 'sum', field: 'weight', alias: 'weight_sum' },
] as const;

/** DX filter operators that map to Corsa keyword search rather than filter conditions. */
const KEYWORD_OPERATORS = new Set(['contains', 'startswith']);

/** DX filter operator → Corsa filter operator. */
const OPERATOR_MAP: Record<string, string> = {
  '=': 'eq',
  '<>': 'ne',
  '>': 'gt',
  '>=': 'gte',
  '<': 'lt',
  '<=': 'lte',
};

interface CorsaKeyword {
  value: string;
  fields: string[];
}

interface CorsaCondition {
  field: string;
  operator: string;
  values?: unknown[];
}

interface CorsaFilterGroup {
  group: 'AND' | 'OR';
  conditions: (CorsaCondition | CorsaFilterGroup)[];
}

/**
 * Intercepts GET requests to `/part/search` and rewrites them as POST requests
 * shaped to the Corsa Search / Grouped-Search API contract.
 *
 * Standard search → POST `/part/search`
 * Grouped search  → POST `/part/search/grouped`
 */
@Injectable()
export class PartSearchGetToPostInterceptor implements HttpInterceptor {
  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (request.method !== 'GET' || !request.url.endsWith('/part/search')) {
      return next.handle(request);
    }

    const p = request.params;
    const skip = p.has('skip') ? Number(p.get('skip')) : undefined;
    const take = p.has('take') ? Number(p.get('take')) : undefined;
    const dxSort: Array<{ selector: string; desc: boolean }> | undefined = p.has('sort')
      ? JSON.parse(p.get('sort')!)
      : undefined;
    const dxFilter: unknown[] | undefined = p.has('filter') ? JSON.parse(p.get('filter')!) : undefined;
    const dxGroup: Array<{ selector: string }> | undefined = p.has('group') ? JSON.parse(p.get('group')!) : undefined;
    const projectId: string | undefined = p.has('projectid') ? p.get('projectid')! : undefined;
    const modelId: string | undefined = p.has('modelid') ? p.get('modelid')! : undefined;

    const groupDepth = dxGroup?.length ?? 0;
    const isGrouped = groupDepth > 0;
    // bomgrouped=true signals that the caller wants quantity via grouped search.
    // BOM grouped mode is suppressed when DX itself is requesting grouping.
    const isBomGrouped = p.has('bomgrouped') && !isGrouped;
    const targetUrl = isGrouped || isBomGrouped ? `${request.url}/grouped` : request.url;

    // Pagination — always required by the Corsa schema
    const pagination =
      skip != null && take != null && take > 0
        ? { pageIndex: Math.floor(skip / take), pageSize: take }
        : { pageIndex: 0, pageSize: 20 };

    // Sort
    const sort = dxSort?.map((s) => ({
      field: s.selector,
      order: s.desc ? 'desc' : 'asc',
    }));

    // Filters + keyword
    let keyword: CorsaKeyword | undefined;
    let filters: CorsaFilterGroup | CorsaCondition | undefined;

    if (dxFilter) {
      const keywordsOut: CorsaKeyword[] = [];
      const converted = this.convertFilter(dxFilter, keywordsOut);

      if (keywordsOut.length) {
        keyword = {
          value: keywordsOut[0].value,
          fields: [...new Set(keywordsOut.flatMap((k) => k.fields))],
        };
      }

      if (converted) {
        filters = 'group' in converted ? converted : { group: 'AND', conditions: [converted] };
      }
    }

    // Always inject server-side filter conditions plus any caller-provided scope filters.
    // objecttype ne IFCDISTRIBUTIONPORT: ports are structural connectors, never BOM items.
    const injectedConditions: CorsaCondition[] = [
      { field: 'objecttype', operator: 'ne', values: ['IFCDISTRIBUTIONPORT'] },
    ];
    if (projectId) injectedConditions.push({ field: 'projectid', operator: 'eq', values: [projectId] });
    if (modelId) injectedConditions.push({ field: 'modelid', operator: 'eq', values: [modelId] });

    if (!filters) {
      filters = { group: 'AND', conditions: injectedConditions };
    } else if ('group' in filters && filters.group === 'AND') {
      (filters as CorsaFilterGroup).conditions.push(...injectedConditions);
    } else {
      filters = { group: 'AND', conditions: [filters, ...injectedConditions] };
    }

    const search = keyword || filters ? { ...(keyword && { keyword }), ...(filters && { filters }) } : undefined;

    // Grouping — DX grouped mode sends only the outermost field (sequential drill-down);
    // BOM grouped mode sends all 6 fixed fields in one request to compute quantities.
    const grouping = isGrouped
      ? {
          groupBy: [{ field: dxGroup![0].selector }],
          aggregations: PART_AGGREGATIONS,
          includeItems: false,
        }
      : isBomGrouped
        ? {
            groupBy: BOM_PART_GROUP_FIELDS.map((f) => ({ field: f })),
            aggregations: BOM_PART_AGGREGATIONS,
            includeItems: false,
          }
        : undefined;

    const body = {
      ...(search && { search }),
      pagination,
      ...(sort?.length && { sort }),
      ...(grouping && { grouping }),
    };

    const postRequest = request.clone({
      method: 'POST',
      url: targetUrl,
      params: new HttpParams(),
      body,
    });

    return next
      .handle(postRequest)
      .pipe(map((event) => this.transformResponse(event, isGrouped, groupDepth, isBomGrouped)));
  }

  private transformResponse(
    event: HttpEvent<unknown>,
    isGrouped: boolean,
    groupDepth: number,
    isBomGrouped: boolean
  ): HttpEvent<unknown> {
    if (!(event instanceof HttpResponse)) return event;

    const body = event.body as any;

    if (isBomGrouped) {
      const groups: any[] = body?.data ?? [];
      const data = groups.map((group: any) => {
        const getKey = (field: string): any =>
          (group.groupKey as any[] | undefined)?.find((k: any) => k.field === field)?.value ?? null;
        const getAgg = (alias: string): number =>
          (group.aggregations as any[] | undefined)?.find((a: any) => a.alias === alias)?.value ?? 0;
        const quantity = group.itemCount ?? 1;

        return {
          // Stable unique key derived from the compound group identity.
          id: BOM_PART_GROUP_FIELDS.map((f) => String(getKey(f) ?? '')).join('\0'),
          partId: null,
          data: {
            productName: getKey('productname'),
            domain: getKey('domain'),
            category: getKey('category'),
            familyName: getKey('familyname'),
            partType: getKey('parttype'),
            size: getKey('size'),
            // Per-unit averages derived by dividing group totals by item count.
            length: quantity > 0 ? getAgg('length_sum') / quantity : 0,
            weight: quantity > 0 ? getAgg('weight_sum') / quantity : 0,
          },
          quantity,
        };
      });

      return event.clone({
        body: {
          data,
          totalCount: body?.pagination?.totalItems ?? 0,
        },
      });
    }

    if (isGrouped) {
      const flatGroups: any[] = body?.data ?? [];
      const dxData = flatGroups.map((group: any) => ({
        key: group.groupKey?.[0]?.value ?? null,
        count: group.itemCount ?? 0,
        // Always null: groupPaging:true means DevExtreme lazy-loads on expand.
        items: null,
        summary: PART_AGGREGATIONS.map(
          (agg) => (group.aggregations as any[] | undefined)?.find((a) => a.alias === agg.alias)?.value ?? 0
        ),
      }));

      return event.clone({
        body: {
          data: dxData,
          totalCount: body?.pagination?.totalItems ?? 0,
        },
      });
    }

    // Flat response: normalise pagination.totalItems → totalCount
    return event.clone({
      body: {
        ...body,
        totalCount: body?.pagination?.totalItems ?? body?.totalCount,
      },
    });
  }

  /**
   * Converts a DevExtreme filter expression into a Corsa `FilterGroup` or `FilterCondition`.
   * Keyword-style operators (`contains`, `startswith`) are extracted into `keywordsOut`
   * rather than included in the filter tree.
   *
   * Returns `null` when the expression produces no usable conditions.
   */
  private convertFilter(dxFilter: unknown, keywordsOut: CorsaKeyword[]): CorsaFilterGroup | CorsaCondition | null {
    if (!Array.isArray(dxFilter) || dxFilter.length === 0) return null;

    // NOT condition: ["!", inner]
    if (dxFilter[0] === '!') {
      const inner = dxFilter[1];
      if (
        Array.isArray(inner) &&
        typeof inner[0] === 'string' &&
        typeof inner[1] === 'string' &&
        inner[1] in OPERATOR_MAP
      ) {
        const inversed = this.invertOperator(OPERATOR_MAP[inner[1]]);
        if (inversed) {
          return { field: inner[0] as string, operator: inversed, values: [inner[2]] };
        }
      }
      return null; // complex NOT — drop
    }

    // Simple leaf: [field, operator, value]
    if (typeof dxFilter[0] === 'string') {
      const [field, operator, value] = dxFilter as [string, string, unknown];
      if (KEYWORD_OPERATORS.has(operator)) {
        keywordsOut.push({ value: String(value), fields: [field] });
        return null;
      }
      // Null/empty values must use Corsa nullability operators (no values array)
      if (value === null || value === '') {
        if (operator === '=') return { field, operator: value === null ? 'isNull' : 'isEmpty' };
        if (operator === '<>') return { field, operator: value === null ? 'isNotNull' : 'isNotEmpty' };
      }

      const corsaOp = OPERATOR_MAP[operator];
      if (!corsaOp) return null; // unsupported operator — drop
      return { field, operator: corsaOp, values: [value] };
    }

    // Compound: [expr, "and"|"or", expr, ...]
    const conditions: (CorsaCondition | CorsaFilterGroup)[] = [];
    let logicalOp: 'AND' | 'OR' = 'AND';

    for (const element of dxFilter) {
      if (typeof element === 'string') {
        logicalOp = element.toUpperCase() as 'AND' | 'OR';
      } else if (Array.isArray(element)) {
        const converted = this.convertFilter(element, keywordsOut);
        if (converted) conditions.push(converted);
      }
    }

    if (!conditions.length) return null;
    if (conditions.length === 1) return conditions[0];
    return { group: logicalOp, conditions };
  }

  private invertOperator(corsaOp: string): string | null {
    const inversions: Record<string, string> = { eq: 'ne', ne: 'eq' };
    return inversions[corsaOp] ?? null;
  }
}
