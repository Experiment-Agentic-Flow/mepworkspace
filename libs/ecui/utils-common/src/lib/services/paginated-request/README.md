# Paginated Request Utility

A reusable utility for handling paginated API requests with concurrent page fetching.

## Overview

`PaginatedRequestHandler` optimizes paginated requests by:

1. Making an initial small request to check total items
2. Calculating required pages based on a larger page size
3. Fetching multiple pages concurrently (up to a configurable concurrency limit)
4. Flattening and returning all results as a single array

## Usage

### Basic Example

```typescript
import { PaginatedRequestHandler } from '@hcworkspace/ecui/utils-common';

// In your service
getItems(id: string): Observable<Item[]> {
  return PaginatedRequestHandler.fetchAllPages({
    fetchPage: (pageNumber, pageSize) =>
      this.client.get<PageResponse<Item>>(
        `${this.apiUrl}?id=${id}&page=${pageNumber}&size=${pageSize}`
      )
  });
}
```

### With Custom Configuration

```typescript
getItems(id: string): Observable<Item[]> {
  return PaginatedRequestHandler.fetchAllPages({
    fetchPage: (pageNumber, pageSize) =>
      this.client.get<PageResponse<Item>>(
        `${this.apiUrl}?id=${id}&page=${pageNumber}&size=${pageSize}`
      ),
    initialPageSize: 50,      // First request page size (default: 10)
    bulkPageSize: 1000,       // Subsequent requests page size (default: 500)
    concurrencyLimit: 10      // Max concurrent requests (default: 5)
  });
}
```

## Configuration Options

| Option             | Type                                                                    | Default  | Description                                |
| ------------------ | ----------------------------------------------------------------------- | -------- | ------------------------------------------ |
| `fetchPage`        | `(pageNumber: number, pageSize: number) => Observable<PageResponse<T>>` | Required | Function to fetch a single page of data    |
| `initialPageSize`  | `number`                                                                | 10       | Page size for the initial request          |
| `bulkPageSize`     | `number`                                                                | 500      | Page size for subsequent bulk requests     |
| `concurrencyLimit` | `number`                                                                | 5        | Maximum number of concurrent HTTP requests |

## How It Works

### Request Flow

1. **Initial Request**: Fetches the first page with `initialPageSize` to determine total items
2. **Quick Return**: If all items fit in the initial page, returns immediately
3. **Single Bulk Request**: If items fit in one `bulkPageSize` page, fetches that single page
4. **Concurrent Pagination**: If multiple pages needed, fetches them concurrently up to `concurrencyLimit`

### Example Scenario

For 1200 items with default settings:

- Initial request: page 1 with size 10 (discovers 1200 total items)
- Calculates 3 pages needed (1200 ÷ 500 = 2.4 → 3 pages)
- Fetches pages 1, 2, 3 with size 500 (5 concurrent max)
- Returns flattened array of all 1200 items

## Error Handling

Failed page requests are caught and logged to console. The utility continues processing remaining pages and returns all successfully fetched items.

```typescript
// Failed page returns empty array, other pages continue
Failed to fetch page 2: <error details>
```

## Type Requirements

Your API response must match the `PageResponse<T>` interface:

```typescript
interface PageResponse<T> {
  itemCount: number;
  totalPages: number;
  totalElements: number;
  items?: Array<T>;
}
```

## Performance Considerations

- **Concurrency Limit**: Adjust based on API rate limits and server capacity
- **Page Sizes**: Balance between request count and response size
  - Smaller `initialPageSize`: Faster initial response for small datasets
  - Larger `bulkPageSize`: Fewer requests for large datasets
- **Network**: Higher concurrency beneficial for high-latency connections

## Examples in Codebase

See these services for real-world usage:

- `EstimateItemService.getByEstimateId()`
- `EstimateItemHistoryService.getItemsHistory()`
