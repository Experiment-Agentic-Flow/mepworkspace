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

/**
 * Maps DevExtreme column dataField names (camelCase, as produced by mapPartToBOMItem)
 * to the lowercase Corsa groupBy field names. Required to avoid Corsa 500 errors when
 * the DX selector duplicates a BOM_PART_GROUP_FIELDS entry, and to normalise casing.
 */
const DX_SELECTOR_TO_CORSA_FIELD: Readonly<Record<string, string>> = {
  productName: 'productname',
  domain: 'domain',
  category: 'category',
  partType: 'parttype',
  size: 'size',
};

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
  fields?: string[];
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
    const searchPattern: string | undefined = p.has('searchpattern')
      ? p.get('searchpattern')?.trim() || undefined
      : undefined;
    // bomgroupfields is provided by BomPartsDataSourceBuilderService to dynamically scope
    // the Corsa groupBy to whichever BOM columns are currently visible or grouped in the grid.
    const bomGroupFields: readonly string[] = p.has('bomgroupfields')
      ? p.get('bomgroupfields')!.split(',').filter(Boolean)
      : BOM_PART_GROUP_FIELDS;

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
          fields: [...new Set(keywordsOut.flatMap((k) => k.fields ?? []))],
        };
      }

      if (converted) {
        filters = 'group' in converted ? converted : { group: 'AND', conditions: [converted] };
      }
    }

    if (searchPattern) {
      // Explicit toolbar search pattern takes precedence over DX-derived keyword extraction.
      // Omitting fields lets Corsa apply its endpoint-defined default keyword field list.
      keyword = { value: searchPattern };
    }

    // Always inject server-side filter conditions plus any caller-provided scope filters.
    // objecttype ne IFCDISTRIBUTIONPORT: ports are structural connectors, never BOM items.
    const injectedConditions: (CorsaCondition | CorsaFilterGroup)[] = [
      { field: 'objecttype', operator: 'ne', values: ['IFCDISTRIBUTIONPORT'] },
    ];
    if (projectId) injectedConditions.push({ field: 'projectid', operator: 'eq', values: [projectId] });
    if (modelId) {
      const modelIds = modelId.split(',').filter(Boolean);
      if (modelIds.length === 1) {
        injectedConditions.push({ field: 'modelid', operator: 'eq', values: [modelIds[0]] });
      } else if (modelIds.length > 1) {
        //--- Multiple model IDs: combine with OR so parts from all loaded models are returned.
        injectedConditions.push({
          group: 'OR',
          conditions: modelIds.map((id) => ({ field: 'modelid', operator: 'eq', values: [id] }) as CorsaCondition),
        });
      }
    }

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
    //
    // For DX grouped mode we request a two-level groupBy: the DX column first, then the
    // remaining BOM identity fields. This collapses raw parts into distinct BOM line items
    // server-side so each leaf group represents exactly one BOM line item. Counting leaf
    // groups per outer key gives the correct DX `count`, preventing phantom skeleton rows.
    //
    // The DX selector is normalised to a Corsa field name via DX_SELECTOR_TO_CORSA_FIELD, and
    // that field is excluded from the sub-levels to avoid sending duplicate fields (Corsa 500).
    //
    // pageSize:500 (API max) fetches all leaf groups in one request so we can re-aggregate
    // client-side without a second round-trip.
    const corsaOuterField = isGrouped
      ? (DX_SELECTOR_TO_CORSA_FIELD[dxGroup![0].selector] ?? dxGroup![0].selector.toLowerCase())
      : undefined;

    const grouping = isGrouped
      ? {
          groupBy: [
            { field: corsaOuterField! },
            ...bomGroupFields.filter((f) => f !== corsaOuterField).map((f) => ({ field: f })),
          ],
          aggregations: PART_AGGREGATIONS,
          includeItems: false,
        }
      : isBomGrouped
        ? {
            groupBy: bomGroupFields.map((f) => ({ field: f })),
            aggregations: BOM_PART_AGGREGATIONS,
            includeItems: false,
          }
        : undefined;

    // When in DX grouped mode we override pagination to fetch all leaf groups in one page so
    // client-side re-aggregation has the full dataset. Capture the original skip/take so we
    // can slice the re-aggregated outer groups back to the DX-requested page.
    const dxGroupSkip = isGrouped ? (skip ?? 0) : 0;
    const dxGroupTake = isGrouped ? (take ?? 20) : 20;
    const resolvedPagination = isGrouped ? { pageIndex: 0, pageSize: 500 } : pagination;

    const body = {
      ...(search && { search }),
      pagination: resolvedPagination,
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
      .pipe(
        map((event) => this.transformResponse(event, isGrouped, isBomGrouped, dxGroupSkip, dxGroupTake, bomGroupFields))
      );
  }

  private transformResponse(
    event: HttpEvent<unknown>,
    isGrouped: boolean,
    isBomGrouped: boolean,
    dxGroupSkip = 0,
    dxGroupTake = 20,
    bomGroupFields: readonly string[] = BOM_PART_GROUP_FIELDS
  ): HttpEvent<unknown> {
    if (!(event instanceof HttpResponse)) return event;

    const body = event.body as any;

    if (isBomGrouped) {
      const rawGroups: any[] = body?.data ?? [];

      // Corsa occasionally returns duplicate group rows with identical 6-field combinations.
      // Merge them before mapping: sum itemCount and sum each aggregation value so the
      // resulting BOM item has correct quantity and per-unit averages.
      const dedupedMap = new Map<string, any>();
      for (const group of rawGroups) {
        const id = bomGroupFields
          .map((f) =>
            JSON.stringify((group.groupKey as any[] | undefined)?.find((k: any) => k.field === f)?.value ?? null)
          )
          .join('\0');
        if (!dedupedMap.has(id)) {
          dedupedMap.set(id, {
            ...group,
            aggregations: (group.aggregations as any[] | undefined)?.map((a: any) => ({ ...a })) ?? [],
          });
        } else {
          const prev = dedupedMap.get(id)!;
          prev.itemCount = (prev.itemCount ?? 1) + (group.itemCount ?? 1);
          for (const agg of (group.aggregations as any[] | undefined) ?? []) {
            const prevAgg = (prev.aggregations as any[]).find((a: any) => a.alias === agg.alias);
            if (prevAgg) prevAgg.value = (prevAgg.value ?? 0) + (agg.value ?? 0);
          }
        }
      }
      const groups = Array.from(dedupedMap.values());

      const data = groups.map((group: any) => {
        const getKey = (field: string): any =>
          (group.groupKey as any[] | undefined)?.find((k: any) => k.field === field)?.value ?? null;
        const getAgg = (alias: string): number =>
          (group.aggregations as any[] | undefined)?.find((a: any) => a.alias === alias)?.value ?? 0;
        const quantity = group.itemCount ?? 1;

        return {
          // Stable unique key. JSON.stringify each segment so null and '' produce distinct
          // tokens ('null' vs '""'), preventing DevExtreme E1040 when Corsa returns separate
          // groups for null vs empty-string values of the same field.
          id: bomGroupFields.map((f) => JSON.stringify(getKey(f))).join('\0'),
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
      const leafGroups: any[] = body?.data ?? [];

      // Re-aggregate leaf groups (one per distinct BOM line item) into outer DX groups.
      // Each leaf group has a compound groupKey: [0] = DX column value, [1..N] = BOM identity.
      // We group by the first key value, count sub-groups (= BOM item count), and sum aggregations.
      const outerMap = new Map<unknown, { key: unknown; count: number; aggSums: Map<string, number> }>();

      for (const leaf of leafGroups) {
        const outerKey = (leaf.groupKey as any[] | undefined)?.[0]?.value ?? null;
        if (!outerMap.has(outerKey)) {
          outerMap.set(outerKey, { key: outerKey, count: 0, aggSums: new Map() });
        }
        const entry = outerMap.get(outerKey)!;
        entry.count += 1;
        for (const agg of PART_AGGREGATIONS) {
          const val = (leaf.aggregations as any[] | undefined)?.find((a: any) => a.alias === agg.alias)?.value ?? 0;
          entry.aggSums.set(agg.alias, (entry.aggSums.get(agg.alias) ?? 0) + val);
        }
      }

      const allOuterGroups = Array.from(outerMap.values());
      const totalGroupCount = allOuterGroups.length;
      const pagedGroups = allOuterGroups.slice(dxGroupSkip, dxGroupSkip + dxGroupTake);

      const dxData = pagedGroups.map((entry) => ({
        key: entry.key,
        count: entry.count,
        // Always null: groupPaging:true means DevExtreme lazy-loads items on expand.
        items: null,
        summary: PART_AGGREGATIONS.map((agg) => entry.aggSums.get(agg.alias) ?? 0),
      }));

      return event.clone({
        body: {
          data: dxData,
          totalCount: totalGroupCount,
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
