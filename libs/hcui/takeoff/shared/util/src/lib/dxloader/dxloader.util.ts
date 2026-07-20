import { LoadOptions } from 'devextreme/data';

/**
 * Extracts the subset of DevExtreme `LoadOptions` properties that the server understands
 * and maps them to plain query-string parameters.
 *
 * A direct spread of `LoadOptions` is intentionally avoided as the object contains
 * client-only fields (`requireTotalCount`, `userData`, `searchExpr`, etc.) that would
 * pollute the request URL.
 */
export function buildDxQueryParams(dxLoadOptions: LoadOptions<any>): Record<string, any> {
  const params: Record<string, any> = {};
  const { skip, take, sort, filter, group, totalSummary } = dxLoadOptions;

  if (skip != null) params['skip'] = skip;
  if (take != null) params['take'] = take;
  if (sort) params['sort'] = JSON.stringify(sort);
  if (filter) params['filter'] = JSON.stringify(filter);
  if (group) params['group'] = JSON.stringify(group);
  if (totalSummary) params['totalSummary'] = JSON.stringify(totalSummary);

  return params;
}
