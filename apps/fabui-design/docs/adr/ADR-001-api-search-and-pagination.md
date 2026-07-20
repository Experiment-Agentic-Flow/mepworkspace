# \*\*Prism API Search and Pagination

## \*Querying, Sorting, and Paginating within Prism’s internal API

- Status: Proposed
- Deciders: [Heath Hodgert](mailto:heath_hodgert@trimble.com)
- Date: 2025-05-06
- Updated: 2025-01-17

# Context and Problem Statement

Prism needs a consistent approach for performing complex searches and pagination for our resource APIs from our client services.

Query parameters used in GET requests are problematic when searching across a large number of properties. There is the potential to reach URL length limits (especially when using UUIDs), they can be error-prone, and the nature of clear-text URLs that can be cached by various network components prohibits searching on sensitive fields (like email addresses).

A common request model is to use “POST-as-GET” to perform search and pagination requests against an API. This typically involves sending a POST request with search criteria and pagination parameters in the request body.

# Decision

We will adopt a “POST-as-GET” pattern for search and pagination requests in our API.

We will utilize an offset-based implementation for pagination of our internal API. If/when we decide to implement public-facing APIs we should leverage cursor-based pagination, whose model should meet Trimble API standards.

# Decision Drivers

**API Design and Usability**

- Our search requirements have grown increasingly complex, surpassing what can be easily expressed in GET query parameters.
- We need a consistent interface for various types of searches across our API.

**Technical Considerations**

- There are URL length limitations with our current GET-based approach, especially for mobile clients.
- While caching is important, our current use case prioritizes real-time data over cached results.

**Performance**

- Our typical search criteria often exceed 2KB, making POST more efficient for data transmission.

**Scalability**

- We anticipate adding more search parameters in the future and need an easily extensible solution.

**Backend Infrastructure**

- Our current stack is well-suited to handling complex JSON search criteria.

**Standards and Best Practices**

- While not strictly RESTful, POST-as-GET is a widely accepted pattern for complex searches in our industry.

**Monitoring and Analytics**

- Our current logging and analytics tools will benefit from the structured nature of POST request bodies.

**Client Ecosystem**

- Our client applications (web and mobile) can easily adapt to sending JSON payloads.

**Development and Maintenance**

- Our team has experience with similar patterns and feels confident in implementing and maintaining this approach.

**Regulatory Compliance**

- POST requests align better with our data protection requirements by keeping potentially sensitive search criteria out of URLs and server logs.

# Consequences

### Positive

1. Increased flexibility in search capabilities and the ability to represent almost any combination of search conditions.
2. More consistent API design across endpoints.
3. Improved ability to handle complex search and sort criteria.
4. Better alignment with our logging and analytics needs.
5. Easier extensibility for future search parameters.

### Negative

1. Slightly increased complexity in API documentation, backend implementation, and client implementation.
2. Potential loss of out-of-the-box cacheability (mitigations to be discussed).
3. Potential for very large requests if many sort fields are specified (mitigations to be discussed).
4. Potential for performance issues with very complex nested conditions (mitigations to be discussed).
5. Need to update existing clients to use the new pattern.

### Risks

1. Potential performance impact for very simple queries that could have been GET requests.
2. Possibility of performance degradation with multiple sort fields, especially on large datasets.
3. Possibility of users constructing overly complex queries that are difficult to optimize.
4. Increased difficulty in caching due to the potential for highly specific queries.
5. Learning curve for new team members or external developers consuming our API.

### Mitigation Strategies

1. Develop comprehensive documentation with examples of common query patterns.
2. Implement server-side query optimization to handle complex nested conditions efficiently.
3. Consider adding a complexity limit to prevent performance issues from extremely nested queries.
4. Implement and document clear limits on `pageSize` and the number of sort fields
5. Optimize database indices to efficiently handle common multi-field sort patterns
6. Provide clear migration guides for existing API consumers to adapt to the new pagination and sorting model.
7. Provide client-side libraries or a query builder interface to simplify query construction.
8. Consider implementing query analysis and optimization for complex sort combinations

# Implementation

There are some out-of-the-box solutions for this type of pattern, but they are third-party libraries that require a client learning curve (such as GraphQL, Query API from Google, etc.). Because this is a private API used only by our own clients (web, mobile), a custom approach is reasonable as we have full control over both the API and the client implementations..

Our new search endpoints will accept POST requests with a JSON body containing:

- `search`: Object with `keyword` and `filters`
- `pagination`: Object with `type`, `pageIndex`, `pageSize,` and `totalItems`
- `sort`: Array of objects containing the `fieldName` and `order`

## Search

### **Keyword Search**

The `keyword` object contains the search term (`value`) along with an optional list of fields to search. If `fields` is not specified or empty, the search will default to all text-searchable fields defined for that entity.

**Basic Keyword Search:**

```json
{
  "search": {
    "keyword": {
      "value": "bridge",
      "fields": ["name"]
    }
  },
  "pagination": { "pageIndex": 0, "pageSize": 20 },
  "sort": [{ "field": "createdat", "order": "desc" }]
}
```

**Multi-Field Keyword Search:**

```json
{
  "search": {
    "keyword": {
      "value": "deck composite large",
      "fields": ["name", "description", "notes"]
    }
  }
}
```

**Default Field Search (fields omitted):**

```json
{
  "search": {
    "keyword": {
      "value": "construction"
    }
  }
}
```

When `fields` is omitted or empty, the backend will search across all fields defined in the entity's `TextSearchableFields` configuration.

**Implementation Details:**

- Keyword search is case-insensitive
- Searches use `Contains` semantics (partial matching)
- Multiple keywords in the `value` are treated as a single search term
- Fields must be string-type fields defined in the entity's `FieldDefinitions`
- Only fields listed in the entity's `KeywordSearchFields` configuration are searchable

**Filters**:  
The "filters" object allows for more specific and structured criteria to narrow down results..

- Grouping: filters can be grouped with AND and OR. These are interpreted **in the order in which they appear in the filter**.
- Nested grouping: groups can be nested, though **nesting is restricted to one level deep**.
- Conditions: these follow a pattern of **FIeld/Operation/Value**. The Field is the name of the field to apply the Operator to, and the Values are what to match on.
- Operator: operations fall within these types of operators
  - Equality: `"eq"` filters for items where the field’s value exactly matches any of the values provided. All data types used in the API are supported.
  - Not Equal: `“ne”` filters for items where the field’s value does not match any of the values provided
  - Boolean Equality: `"beq"` filters for items where the field’s **boolean** value exactly matches “true” or “false”. Only true or false values are valid.
  - Boolean Not Equal: `“bne”` filters for items where the field’s **boolean** value does not match any of the values provided. Only true or false values are valid.
  - Range:.
    - `“between”` matches values from the field that fall within the specified range. In other words: “where age is \>= 30 and \<= 40.”
    - Date ranges use the same approach only with date or datetime values. Example: `“values”: [“2024-01-01”, “2024-03-14”]`
    - `“gte”`: matches all field values that are greater than or equal to the provided value
    - `“lte”`: matches all field values that are less than or equal to the provided value
    - `“gt”`: matches all field values that are greater than the provided value
    - `“lt”`: matches all field values that are less than the provided value

| { "search": { "filters": { "group": "AND", "conditions": \[ { "field": "age", "operator": "between", "values": \[30,40\] }, { "group": "OR", "conditions": \[ { "field": "city", "operator": "eq", "values": \["New York"\] }, { "field": "city", "operator": "eq", "values": \["Los Angeles"\] } \] }, { "group": "AND", "conditions": \[ { "field": "status", "operator": "eq", "values": \["active"\] }, { "field": "subscription", "operator": "eq", "values": \["premium"\] } \] } \] } }, “pagination”: { … }, “sort”: \[{ … }\]} |
| :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |

We can design filters to be as simple or complex as needed. Some additional considerations:

- Nested filters: For more complex data structures, we might need nested filter objects.
- Fuzzy matching: For text fields, we might want to allow fuzzy matching rather than exact matches.
- The backend will need to recursively process this structure to build the appropriate database query.
- We'll need to provide clear documentation and possibly client libraries to help API consumers construct these more complex queries.
- We should consider implementing query validation to ensure the structure is correct and to prevent overly complex queries that might impact performance.
- The API might benefit from a query builder interface to help users construct these more complex queries.
  - Our Specification pattern uses a builder interface and the filters should be translated into specifications passed into the resource access layer, which then translates the criteria into appropriate database queries within the resource access services.

## Pagination

| { "search": { ... }, "pagination": { "type": "offset", "pageIndex": 1, "pageSize": 20, “totalItems”: 5 }, "sort": \[{ ... }\]} |
| :----------------------------------------------------------------------------------------------------------------------------- |

- The `type` determines whether to use offset-based pagination or cursor-based pagination.
  - Valid values are `offset` or `cursor`.
- For `offset`\-based pagination:
  - The backend should interpret `pageIndex` as zero-based (0 for the first page, 1 for the second, etc.)
  - The backend should add validation to ensure `pageIndex` is non-negative and `pageSize` is within acceptable limits
  - The `totalItems` should be the total number of items found by the query.
- For `cursor`\-based pagination:
  - To be determined at a future date.

Pagination Types \- origin: [Pagination in MongoDB for Prism-Accounting](https://docs.google.com/document/d/1vJXZCik-H_rsYYLxpsjMGf4nYGA5axkwjZDG-Uxp3do/edit?usp=sharing)

**Offset-Based Pagination**  
Offset-Based Pagination uses skip and limit to paginate results by calculating the number of documents to skip based on the page number and then limiting the number of documents to retrieve. The database engine has to scan through the documents to skip the specified number of documents before returning the desired set. This means that for higher page numbers, the engine has to process more documents to reach the starting point of the requested page, which can lead to inefficiencies and slower performance as the dataset grows.

```c
return database.GetCollection<BsonDocument>("JournalEntries")
                   .Find(new BsonDocument())
                   .Skip(pageNumber)
                   .Limit(pageSize)
                   .ToList();
```

| Pros                                                       | Cons                                                                                                                                                               |
| :--------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Simple to implement. Direct access to **any page number**. | Performance degrades with large datasets due to increasing skip offsets. Inconsistent results if the dataset changes frequently (it works better with static data) |

**Cursor-Based Pagination**  
Cursor-Based Pagination uses a unique identifier (like \_id) to keep track of the position in the dataset and paginate results by retrieving documents greater than the last seen identifier. This approach allows the database engine to jump directly to the desired documents without needing to process all the preceding ones. As a result, it avoids the inefficiencies of skipping and is generally faster and more efficient for large datasets, especially when dealing with sequential access patterns.

```c
public List<BsonDocument> GetDocumentsWithCursorPagination(IMongoDatabase database, int pageSize, ObjectId? lastSeenId = null)
{
    var collection = database.GetCollection<BsonDocument>("JournalEntries");
    var filter = lastSeenId.HasValue ? Builders<BsonDocument>.Filter.Gt("_id", lastSeenId.Value) : Builders<BsonDocument>.Filter.Empty;

    return collection.Find(filter)
                     .Limit(pageSize)
                     .ToList();
}
```

| Pros                                                                                                                                          | Cons                                                                                                     |
| :-------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------- |
| More efficient for large datasets as it avoids skipping documents. Consistent results even when the dataset changes. (good with dynamic data) | Slightly more complex to implement. Sequential access only; **cannot jump directly to a specific page.** |

## Sort

| { "search": { ... }, "pagination": { ... }, "sort": \[ {  "field": "status",  "order": "asc"  }, {  "field": "startDate",  "order": "desc" } \]} |
| :----------------------------------------------------------------------------------------------------------------------------------------------- |

- The backend needs to apply sort criteria in the order they appear in the array
- We should define a maximum number of sort fields to prevent performance issues
- We should consider documenting common/allowed sort fields to guide API users
- Exclude “Id” field from valid field values.

## Endpoints

### Definitions

In the system, there are two types of endpoints designed for data retrieval: Fetch and Search.

The Fetch endpoint is intended for retrieving a single resource. **It operates independently of the interface described in this document.** This endpoint accepts a single identifier and returns a record containing all its properties.

Conversely, the Search endpoint leverages the interface outlined in this document. It returns records with a subset of properties tailored to specific use cases. Keyword searches are implemented in an autocomplete style, allowing for broad and undefined criteria (atlas search). In contrast, filter searches apply specific criteria based on indexed properties.

### Requests

Requests will continue to retain the tenant and company “context” of the current request within the URL. This makes it easier to distinguish between context, which is used for authorization purposes, and the search parameters.

Endpoints at the resource level, where each resource has its own unique search parameters. This style endpoint is intended to replace the existing resource level GET endpoints.

`POST v1/tenant/<tenantId>/companies/<companyId>/vendor/search`

| { "search": { "filters": { "group": "AND", "conditions": \[{ "field": "type", "operator": "==", "values": \["supplier"\] },{ "field": "status", "operator": "==", "values": \["active"\] }\] } }, "pagination": { "type": "offset", "pageIndex": 1, "pageSize": 20, “totalItems”: 5 }, "sort": \[{  "field": "description",  "order": "asc" },{  "field": "startDate", "order": "desc" }\]} |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |

##

Endpoints for searching across different collections of resources, where results might contain objects of different types (i.e. Vendors, Jobs, Contacts, etc.). This type of request would also need to retain the tenant and company “context” of the request in the URL. This makes it easier to distinguish between context, which is used for authorization purposes, and the search parameters.

`POST v1/tenant/<tenantId>/companies/<companyId>/search`

| { "search": { "keyword": "deck", "filters": { "group": "AND", "conditions": \[{ "field": "city", "operator": "==", "values": \["Bellevue"\] },{ "field": "contact", "operator": "==", "values": \["Jane Doe"\] },{ "field": "cost":, "operator": "between", "values": \[ 1000, 5000 \] },{ "field": "start_date", "operator": "between", "values": \[ "2024-01-01", "2024-12-31" \] },{ "field": "hours", "operator": "\>", "values": \[100\] }\] } }, "pagination": { "type": "offset", "pageIndex": 1, "pageSize": 20, “totalItems”: 5 }, "sort": \[{  "field": "start_date", "order": "asc"  }\]} |
| :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |

##

### Responses

After a search, the results should include all the criteria from the post and the items being returned.

- `data[]`: An array of items returned from the search
- `search`: Object with `keyword` and `filters`
- `pagination`: Object with `type`, `pageIndex`, `pageSize`, and `totalItems`
- `sort`: Object with `field` and `order`

| { "data": \[{ "company": "ABC", "name": "Ballard Office Supply", "description": "Office supply, King County Only", "status": "active" },{ "company": "ABC", "name": "OfficeSpace", "description": "Retail. Non-King County Only", "status": "active" }\], "search": { "filters": { "group": "AND", "conditions": \[{ "field": "type", "operator": "eq", "values": \["supplier"\] },{ "field": "status", "operator": "eq", "values": \["active"\] }\] } }, "pagination": { "type": "offset", "pageIndex": 1, "pageSize": 20, "totalItems": 2 }, "sort": \[{  "field": "name",  "order": "asc" }\]} |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |

# Alternatives Considered

1. GraphQL: Offers more flexibility but introduces significant complexity to our stack.
2. Enhanced GET requests: Considered but rejected due to URL length limitations and reduced query expressiveness.
3. Separate endpoints for simple and complex searches: Rejected to maintain API consistency.
4. Team.Query: an existing Viewpoint model that is a strong contender. Rejected as it is designed to map to IQueryable in .NET and is tightly coupled with the design behind EntityFramework with SQL Server. However it did influence our solution in a few ways.

# References

[Pagination in MongoDB for Prism-Accounting](https://docs.google.com/document/d/1vJXZCik-H_rsYYLxpsjMGf4nYGA5axkwjZDG-Uxp3do/edit) \- [Roberto Madrid](mailto:roberto_madrid@trimble.com)

Google Search API: [https://rapidapi.com/blog/how-to-use-google-search-api/](https://rapidapi.com/blog/how-to-use-google-search-api/)

GraphQL: [https://graphql.org/](https://graphql.org/)

Team.Query:

- [https://dev.azure.com/ViewpointVSO/MyViewpoint/\_git/viewpoint-team-sdk?\_a=contents\&version=GBmain\&path=%2Fsrc%2FViewpoint.Team.Query](https://dev.azure.com/ViewpointVSO/MyViewpoint/_git/viewpoint-team-sdk?_a=contents&version=GBmain&path=%2Fsrc%2FViewpoint.Team.Query)
- [https://github.com/trimble-oss/viewpoint-api/blob/main/docs/console-overview.md](https://github.com/trimble-oss/viewpoint-api/blob/main/docs/console-overview.md)

POST-as-GET: [https://gotapi.com/api-get-vs-post/](https://gotapi.com/api-get-vs-post/)

[RFC \- RPC over HTTP Specification](https://docs.google.com/document/d/1vUfYyTCQeRNfuVXawXxmxCPA1GW2Aka3TUcuw7Dn0Rs/edit?tab=t.0#heading=h.mu77utioi122)
