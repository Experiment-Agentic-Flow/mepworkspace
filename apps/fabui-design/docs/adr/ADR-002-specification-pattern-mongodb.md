# **Specification Pattern**

## _MongoDB Repository_

- Status: Accepted
- Deciders: [Heath Hodgert](mailto:heath_hodgert@trimble.com)
- Date: 2025-05-06
- Updated: 2025-01-17

## **1\. Introduction**

This document describes the architecture design for implementing the Specification pattern in a MongoDB repository for the Corsa Pre-Fabrication API. The pattern encapsulates query logic, including filtering, sorting, and pagination, within specification classes using LINQ expressions.

The implementation includes an advanced search architecture that supports:

- **Dynamic Filtering**: Type-aware field filtering with operators (eq, ne, between, gte, lte, gt, lt, beq, bne)
- **Keyword Search**: Full-text search across configurable string fields
- **Multi-Field Sorting**: Ascending/descending sort on any defined field
- **Pagination**: Skip/take with comprehensive metadata
- **Type Safety**: Strongly-typed field definitions with compile-time validation

This approach promotes code reusability, readability, maintainability, and seamless integration with MongoDB through the MongoDB.Driver.

## **2\. Objectives**

- Encapsulate query logic within specification classes
- Support dynamic search with type-aware filtering
- Enable keyword search across configurable fields
- Provide flexible sorting and pagination
- Promote code reusability and maintainability
- Enhance error handling and logging for repository operations
- Implement retry policies for robust database operations
- Ensure type safety through strongly-typed field definitions

## **3\. System Overview**

The system is a MongoDB repository designed to perform CRUD operations with support for filtering, sorting, and pagination. The repository uses the Specification pattern to encapsulate query logic, improving separation of concerns and code reusability.

## **4\. Design Details**

### **4.1 Document Interface**

All MongoDB documents implement the `IShardedDocument` interface, ensuring tenant isolation through sharding.

```csharp
/// <summary>
/// Interface for documents that are sharded by tenant
/// </summary>
public interface IShardedDocument
{
    /// <summary>
    /// Gets or sets the tenant identifier for multi-tenant isolation
    /// This field is used as the shard key in MongoDB Atlas
    /// </summary>
    string TenantId { get; set; }
}
```

Documents inherit from `AuditableDocument` which provides audit tracking:

```csharp
/// <summary>
/// Base class for auditable MongoDB documents
/// </summary>
public abstract class AuditableDocument : IMongoDocument, IShardedDocument
{
    [BsonId]
    [BsonRequired]
    public string? Id { get; set; }

    [BsonRequired]
    public required string TenantId { get; set; }

    /// <summary>
    /// Audit information for document creation
    /// </summary>
    public AuditInfo? CreateInfo { get; set; }

    /// <summary>
    /// Audit information for last update
    /// </summary>
    public AuditInfo? UpdateInfo { get; set; }
}
```

### **4.2 Pagination Support**

Pagination is built into the specification pattern through `Skip` and `Take` properties, with results returned in a `PagedResult<T>` containing `PaginationMetadata`:

```csharp
/// <summary>
/// Represents a paginated result set with metadata
/// </summary>
public class PagedResult<T>
{
    /// <summary>
    /// The collection of items in the current page
    /// </summary>
    public IEnumerable<T> Items { get; set; } = [];

    /// <summary>
    /// Pagination metadata
    /// </summary>
    public PaginationMetadata Pagination { get; set; } = new();
}

/// <summary>
/// Pagination metadata for paginated results
/// </summary>
public class PaginationMetadata
{
    /// <summary>
    /// Current page number (1-based)
    /// </summary>
    public int CurrentPage { get; set; }

    /// <summary>
    /// Number of items per page
    /// </summary>
    public int PageSize { get; set; }

    /// <summary>
    /// Total number of items across all pages
    /// </summary>
    public long TotalCount { get; set; }

    /// <summary>
    /// Total number of pages
    /// </summary>
    public int TotalPages { get; set; }

    /// <summary>
    /// Whether there is a previous page
    /// </summary>
    public bool HasPrevious { get; set; }

    /// <summary>
    /// Whether there is a next page
    /// </summary>
    public bool HasNext { get; set; }

    /// <summary>
    /// Creates pagination metadata with calculated values
    /// </summary>
    public static PaginationMetadata Create(long totalCount, int currentPage, int pageSize)
    {
        var totalPages = pageSize > 0 ? (int)Math.Ceiling(totalCount / (double)pageSize) : 0;

        return new PaginationMetadata
        {
            CurrentPage = currentPage,
            PageSize = pageSize,
            TotalCount = totalCount,
            TotalPages = totalPages,
            HasPrevious = currentPage > 1,
            HasNext = currentPage < totalPages
        };
    }
}
```

### **4.3 Specification Interface**

The `ISpecification<T>` interface defines query specifications using LINQ expressions:

```csharp
/// <summary>
/// Interface for defining query specifications with LINQ expressions
/// </summary>
public interface ISpecification<T>
{
    /// <summary>
    /// Gets the filter criteria as a LINQ expression
    /// </summary>
    Expression<Func<T, bool>>? Criteria { get; }

    /// <summary>
    /// Gets the list of include expressions for eager loading
    /// </summary>
    List<Expression<Func<T, object>>> Includes { get; }

    /// <summary>
    /// Gets the list of include strings for eager loading
    /// </summary>
    List<string> IncludeStrings { get; }

    /// <summary>
    /// Gets the ascending order by expression
    /// </summary>
    Expression<Func<T, object>>? OrderBy { get; }

    /// <summary>
    /// Gets the descending order by expression
    /// </summary>
    Expression<Func<T, object>>? OrderByDescending { get; }

    /// <summary>
    /// Gets the group by expression
    /// </summary>
    Expression<Func<T, object>>? GroupBy { get; }

    /// <summary>
    /// Gets the number of items to skip (for pagination)
    /// </summary>
    int? Skip { get; }

    /// <summary>
    /// Gets the number of items to take (for pagination)
    /// </summary>
    int? Take { get; }

    /// <summary>
    /// Gets whether paging is enabled
    /// </summary>
    bool IsPagingEnabled { get; }
}
```

### **4.3a ISearchSpecification Interface**

The `ISearchSpecification<T>` interface extends `ISpecification<T>` to support dynamic search operations:

```csharp
/// <summary>
/// Interface for search specifications that support dynamic filtering, sorting, and pagination
/// </summary>
public interface ISearchSpecification<T> : ISpecification<T>
{
    /// <summary>
    /// Adds a criteria expression to the specification
    /// </summary>
    void AddCriteria(Expression<Func<T, bool>> criteriaExpression);

    /// <summary>
    /// Applies ascending ordering to the specification
    /// </summary>
    void ApplyOrderBy(Expression<Func<T, object>> orderByExpression);

    /// <summary>
    /// Applies descending ordering to the specification
    /// </summary>
    void ApplyOrderByDescending(Expression<Func<T, object>> orderByDescendingExpression);

    /// <summary>
    /// Applies pagination to the specification
    /// </summary>
    void ApplyPaging(int skip, int take);
}
```

### **4.4 BaseSpecification Class**

The `BaseSpecification<T>` class provides a base implementation with fluent methods for building specifications:

```csharp
/// <summary>
/// Base specification class for defining query criteria using LINQ expressions
/// </summary>
public abstract class BaseSpecification<T> : ISpecification<T>
{
    protected BaseSpecification()
    {
    }

    protected BaseSpecification(Expression<Func<T, bool>> criteria)
    {
        Criteria = criteria;
    }

    public Expression<Func<T, bool>>? Criteria { get; private set; }
    public List<Expression<Func<T, object>>> Includes { get; } = new();
    public List<string> IncludeStrings { get; } = new();
    public Expression<Func<T, object>>? OrderBy { get; private set; }
    public Expression<Func<T, object>>? OrderByDescending { get; private set; }
    public Expression<Func<T, object>>? GroupBy { get; private set; }
    public int? Skip { get; private set; }
    public int? Take { get; private set; }
    public bool IsPagingEnabled { get; private set; }

    /// <summary>
    /// Adds criteria (combines with AND logic if criteria already exists)
    /// </summary>
    protected void AddCriteria(Expression<Func<T, bool>> criteriaExpression)
    {
        if (Criteria == null)
        {
            Criteria = criteriaExpression;
        }
        else
        {
            var parameter = Expression.Parameter(typeof(T));
            var combined = Expression.AndAlso(
                Expression.Invoke(Criteria, parameter),
                Expression.Invoke(criteriaExpression, parameter)
            );
            Criteria = Expression.Lambda<Func<T, bool>>(combined, parameter);
        }
    }

    /// <summary>
    /// Applies ascending ordering
    /// </summary>
    protected void ApplyOrderBy(Expression<Func<T, object>> orderByExpression)
    {
        OrderBy = orderByExpression;
    }

    /// <summary>
    /// Applies descending ordering
    /// </summary>
    protected void ApplyOrderByDescending(Expression<Func<T, object>> orderByDescendingExpression)
    {
        OrderByDescending = orderByDescendingExpression;
    }

    /// <summary>
    /// Applies pagination
    /// </summary>
    protected void ApplyPaging(int skip, int take)
    {
        Skip = skip;
        Take = take;
        IsPagingEnabled = true;
    }
}
```

### **4.4a BaseSearchSpecification Class**

The `BaseSearchSpecification<T>` extends `BaseSpecification<T>` and exposes methods for dynamic search:

```csharp
/// <summary>
/// Base specification class for search operations with dynamic filtering, sorting, and pagination
/// </summary>
public abstract class BaseSearchSpecification<T> : BaseSpecification<T>, ISearchSpecification<T>
{
    protected BaseSearchSpecification() : base()
    {
    }

    protected BaseSearchSpecification(Expression<Func<T, bool>> criteria) : base(criteria)
    {
    }

    /// <summary>
    /// Adds a criteria expression to the specification (public for dynamic search)
    /// </summary>
    public new void AddCriteria(Expression<Func<T, bool>> criteriaExpression)
    {
        base.AddCriteria(criteriaExpression);
    }

    /// <summary>
    /// Applies ascending ordering to the specification (public for dynamic search)
    /// </summary>
    public new void ApplyOrderBy(Expression<Func<T, object>> orderByExpression)
    {
        base.ApplyOrderBy(orderByExpression);
    }

    /// <summary>
    /// Applies descending ordering to the specification (public for dynamic search)
    /// </summary>
    public new void ApplyOrderByDescending(Expression<Func<T, object>> orderByDescendingExpression)
    {
        base.ApplyOrderByDescending(orderByDescendingExpression);
    }

    /// <summary>
    /// Applies pagination to the specification (public for dynamic search)
    /// </summary>
    public new void ApplyPaging(int skip, int take)
    {
        base.ApplyPaging(skip, take);
    }
}
```

### **4.5 MongoReadRepository with PaginationMetadata**

The `MongoReadRepository` uses `PaginationMetadata` for pagination responses:

```csharp
public class MongoReadRepository<TEntity, TDocument> : IReadRepository<TEntity>
    where TEntity : class
    where TDocument : class, IShardedDocument
{
    protected readonly IMongoCollection<TDocument> Collection;
    protected readonly IMapper Mapper;
    protected readonly ITenantContext TenantContext;
    protected readonly ILogger Logger;
    protected readonly TenantFilterInterceptor<TDocument> TenantFilter;
    protected readonly MongoSpecificationEvaluator<TDocument> SpecificationEvaluator;

    public virtual async Task<PagedResult<TEntity>> ListPagedAsync(ISpecification<TEntity> specification)
    {
        var filter = SpecificationEvaluator.GetFilter(specification);
        var totalCount = await Collection.CountDocumentsAsync(filter);

        var query = Collection.Find(filter);
        query = SpecificationEvaluator.ApplySorting(query, specification);
        query = SpecificationEvaluator.ApplyPaging(query, specification);

        var documents = await query.ToListAsync();
        var entities = Mapper.Map<List<TEntity>>(documents);

        var currentPage = specification.Skip.HasValue && specification.Take.HasValue
            ? (specification.Skip.Value / specification.Take.Value) + 1
            : 1;
        var pageSize = specification.Take ?? entities.Count;

        return new PagedResult<TEntity>
        {
            Items = entities,
            Pagination = PaginationMetadata.Create(totalCount, currentPage, pageSize)
        };
    }
}
```

### **4.6 Real-World Example with Advanced Search**

Here's how the new search architecture is used in the Project search functionality:

#### **4.6a Field Definitions**

Field definitions map field names to their type-specific selectors:

```csharp
/// <summary>
/// Defines the searchable, filterable, and sortable fields for Project search operations
/// </summary>
public static class ProjectSearchFieldDefinitions
{
    /// <summary>
    /// Field definitions - maps field names to their types and selectors
    /// </summary>
    public static readonly Dictionary<string, FieldDefinition<Project>> Fields = new()
    {
        // String fields - support text search, filtering (eq, ne), and sorting
        ["name"] = FieldDefinition<Project>.String(p => p.Name, p => p.Name ?? string.Empty),
        ["status"] = FieldDefinition<Project>.String(p => p.Status, p => p.Status ?? string.Empty),
        ["priority"] = FieldDefinition<Project>.String(p => p.Priority, p => p.Priority ?? string.Empty),
        ["projecttype"] = FieldDefinition<Project>.String(p => p.ProjectType, p => p.ProjectType ?? string.Empty),

        // DateTime fields - support filtering (between, gte, lte, gt, lt) and sorting
        ["startdate"] = FieldDefinition<Project>.DateTime(p => p.StartDate, p => p.StartDate),
        ["estimatedcompletion"] = FieldDefinition<Project>.DateTime(
            p => p.EstimatedCompletion!.Value,
            p => p.EstimatedCompletion ?? DateTime.MinValue),
        ["createdat"] = FieldDefinition<Project>.DateTime(
            p => p.CreateInfo!.Timestamp,
            p => p.CreateInfo!.Timestamp)
    };

    /// <summary>
    /// Fields that support keyword search (full-text search)
    /// </summary>
    public static readonly string[] TextSearchableFields = { "name" };

    /// <summary>
    /// Default field to sort by
    /// </summary>
    public const string DefaultSortField = "createdat";
}
```

#### **4.6b Search Specification**

Minimal entity-specific search specification:

```csharp
/// <summary>
/// Specification for project search with dynamic filtering, sorting, and pagination
/// </summary>
public class ProjectSearchSpecification : BaseSearchSpecification<Project>
{
    public ProjectSearchSpecification() : base()
    {
    }
}
```

#### **4.6c Processor Implementation**

The processor uses `SearchSpecificationBuilder` to construct specifications from request data:

```csharp
public async Task<SearchProjectsResponse> SearchAsync(SearchProjectsRequest request)
{
    logger.LogInformation("Searching projects with keyword: {Keyword}, PageIndex: {PageIndex}",
        request.Search?.Keyword?.Value, request.Pagination.PageIndex);

    try
    {
        // Normalize the request
        request.Normalize();

        // Build specification using the generic builder
        var specification = BuildSearchSpecification(request);

        // Execute the query with pagination
        var pagedResult = await projectAccessor.ListPagedAsync(specification);

        // Map to response
        var response = new SearchProjectsResponse
        {
            Data = mapper.Map<List<ProjectResponse>>(pagedResult.Items),
            Search = request.Search,
            Pagination = PaginationMetadata.Create(
                totalItems: pagedResult.Pagination.TotalItems,
                pageIndex: request.Pagination.PageIndex,
                pageSize: request.Pagination.PageSize
            ),
            Sort = request.Sort
        };

        logger.LogInformation("Search returned {Count} projects out of {Total} total",
            response.Data.Count, response.Pagination.TotalItems);

        return response;
    }
    catch (Exception ex)
    {
        logger.LogError(ex, "Error searching projects");
        throw;
    }
}

private ProjectSearchSpecification BuildSearchSpecification(SearchProjectsRequest request)
{
    var builder = new SearchSpecificationBuilder<Project, ProjectSearchSpecification>(
        ProjectSearchFieldDefinitions.Fields);

    // Apply keyword search if provided
    if (request.Search?.Keyword != null)
    {
        if (request.Search.Keyword.Fields == null || request.Search.Keyword.Fields.Count == 0)
        {
            request.Search.Keyword.Fields = ProjectSearchFieldDefinitions.TextSearchableFields.ToList();
        }

        builder.WithKeyword(request.Search.Keyword);
    }

    return builder
        .WithFilters(request.Search?.Filters)
        .WithSorting(request.Sort, ProjectSearchFieldDefinitions.DefaultSortField)
        .WithPagination(request.Pagination.PageIndex, request.Pagination.PageSize)
        .Build();
}
```

#### **4.6d Example Search Request**

```json
{
  "search": {
    "keyword": {
      "value": "bridge",
      "fields": ["name"]
    },
    "filters": {
      "group": "AND",
      "conditions": [
        {
          "field": "status",
          "operator": "eq",
          "values": [{ "value": "active" }]
        },
        {
          "field": "startdate",
          "operator": "gte",
          "values": [{ "value": "2024-01-01" }]
        }
      ]
    }
  },
  "sort": [{ "field": "createdat", "order": "desc" }],
  "pagination": {
    "pageIndex": 0,
    "pageSize": 20
  }
}
```

The response includes:

- `Data`: Collection of entities for the current page
- `Pagination.CurrentPage`: Current page number (0-based index)
- `Pagination.PageSize`: Number of items per page
- `Pagination.TotalItems`: Total items across all pages
- `Pagination.TotalPages`: Total number of pages
- `Pagination.HasPrevious`: Whether a previous page exists
- `Pagination.HasNext`: Whether a next page exists
- `Search`: Echo of search criteria
- `Sort`: Echo of sort options

## **4a. Advanced Search Architecture**

### **4a.1 SearchSpecificationBuilder**

The `SearchSpecificationBuilder<TEntity, TSpecification>` is a generic helper class that dynamically constructs specifications from search requests using field definitions:

```csharp
/// <summary>
/// Generic helper for building search specifications with filtering, sorting, and pagination
/// </summary>
public class SearchSpecificationBuilder<TEntity, TSpecification>
    where TEntity : class
    where TSpecification : ISearchSpecification<TEntity>, new()
{
    private readonly TSpecification _specification;
    private readonly Dictionary<string, FieldDefinition<TEntity>> _fieldDefinitions;

    public SearchSpecificationBuilder(Dictionary<string, FieldDefinition<TEntity>> fieldDefinitions)
    {
        _specification = new TSpecification();
        _fieldDefinitions = fieldDefinitions;
    }

    /// <summary>
    /// Applies a keyword search across specified fields
    /// </summary>
    public SearchSpecificationBuilder<TEntity, TSpecification> WithKeyword(KeywordSearch? keywordSearch)
    {
        // Builds case-insensitive LIKE queries across specified string fields
        // Combines multiple field searches with OR logic
    }

    /// <summary>
    /// Applies filter group to the specification
    /// </summary>
    public SearchSpecificationBuilder<TEntity, TSpecification> WithFilters(FilterGroup? filterGroup)
    {
        // Recursively processes filter conditions and groups
        // Uses type-specific filter strategies for each field type
    }

    /// <summary>
    /// Applies sorting to the specification
    /// </summary>
    public SearchSpecificationBuilder<TEntity, TSpecification> WithSorting(
        List<SortField>? sortFields,
        string defaultSortField = "createdat")
    {
        // Applies first sort field (MongoDB limitation)
        // Falls back to default field if not specified or invalid
    }

    /// <summary>
    /// Applies pagination to the specification
    /// </summary>
    public SearchSpecificationBuilder<TEntity, TSpecification> WithPagination(int pageIndex, int pageSize)
    {
        // Calculates skip value from page index and size
    }

    /// <summary>
    /// Builds and returns the specification
    /// </summary>
    public TSpecification Build() => _specification;
}
```

### **4a.2 Field Definition System**

The `FieldDefinition<TEntity>` class provides type-safe field mapping:

```csharp
/// <summary>
/// Defines a field that can be used for filtering, sorting, and searching
/// </summary>
public class FieldDefinition<TEntity> where TEntity : class
{
    public FieldType FieldType { get; set; }
    public Expression<Func<TEntity, string?>>? StringSelector { get; set; }
    public Expression<Func<TEntity, bool?>>? BooleanSelector { get; set; }
    public Expression<Func<TEntity, DateTime>>? DateTimeSelector { get; set; }
    public Expression<Func<TEntity, decimal?>>? NumberSelector { get; set; }
    public Expression<Func<TEntity, object>> OrderBySelector { get; set; } = null!;

    // Factory methods for creating field definitions
    public static FieldDefinition<TEntity> String(
        Expression<Func<TEntity, string?>> stringSelector,
        Expression<Func<TEntity, object>> orderBySelector);

    public static FieldDefinition<TEntity> Boolean(
        Expression<Func<TEntity, bool?>> booleanSelector,
        Expression<Func<TEntity, object>> orderBySelector);

    public static FieldDefinition<TEntity> DateTime(
        Expression<Func<TEntity, System.DateTime>> dateTimeSelector,
        Expression<Func<TEntity, object>> orderBySelector);

    public static FieldDefinition<TEntity> Number(
        Expression<Func<TEntity, decimal?>> numberSelector,
        Expression<Func<TEntity, object>> orderBySelector);
}

public enum FieldType
{
    String,    // Supports: eq, ne operators
    Boolean,   // Supports: beq, bne operators
    DateTime,  // Supports: between, gte, lte, gt, lt operators
    Number     // Supports: eq, ne, between, gte, lte, gt, lt operators
}
```

### **4a.3 Filter Strategy Pattern**

Type-specific filter strategies handle operator application for different field types:

```csharp
/// <summary>
/// Strategy interface for applying field-specific filters
/// </summary>
internal interface IFieldFilterStrategy<TEntity> where TEntity : class
{
    void ApplyFilter(
        FieldDefinition<TEntity> fieldDefinition,
        string @operator,
        List<FilterValue> values,
        Action<Expression<Func<TEntity, bool>>> addCriteria);
}

// Implementations:
// - StringFilterStrategy<TEntity>   : Handles eq, ne
// - BooleanFilterStrategy<TEntity>  : Handles beq, bne
// - DateTimeFilterStrategy<TEntity> : Handles between, gte, lte, gt, lt
// - NumberFilterStrategy<TEntity>   : Handles eq, ne, between, gte, lte, gt, lt
```

**Supported Operators by Field Type:**

| Field Type | Operators                                       | Example                                                                                     |
| ---------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------- |
| String     | `eq`, `ne`                                      | `{"field": "status", "operator": "eq", "values": [{"value": "active"}]}`                    |
| Boolean    | `beq`, `bne`                                    | `{"field": "isactive", "operator": "beq", "values": [{"value": "true"}]}`                   |
| DateTime   | `between`, `gte`, `lte`, `gt`, `lt`             | `{"field": "startdate", "operator": "gte", "values": [{"value": "2024-01-01"}]}`            |
| Number     | `eq`, `ne`, `between`, `gte`, `lte`, `gt`, `lt` | `{"field": "price", "operator": "between", "values": [{"value": "100"}, {"value": "500"}]}` |

### **4a.4 Search Request Models**

```csharp
/// <summary>
/// Base search request with criteria, sorting, and pagination
/// </summary>
public class SearchRequest
{
    public SearchCriteria? Search { get; set; }
    public List<SortField>? Sort { get; set; }
    public PaginationCriteria Pagination { get; set; } = new();
}

/// <summary>
/// Search criteria with keyword and filters
/// </summary>
public class SearchCriteria
{
    public KeywordSearch? Keyword { get; set; }
    public FilterGroup? Filters { get; set; }
}

/// <summary>
/// Keyword search configuration
/// </summary>
public class KeywordSearch
{
    public string? Value { get; set; }
    public List<string>? Fields { get; set; }
}

/// <summary>
/// Filter group with AND/OR logic and conditions
/// </summary>
public class FilterGroup : FilterElement
{
    public string Group { get; set; } = "AND";
    public List<FilterElement> Conditions { get; set; } = new();
}

/// <summary>
/// Individual filter condition
/// </summary>
public class FilterCondition : FilterElement
{
    public string Field { get; set; } = string.Empty;
    public string Operator { get; set; } = string.Empty;
    public List<FilterValue> Values { get; set; } = new();
}
```

### **4a.5 Benefits of the Search Architecture**

1. **Type Safety**: Compile-time validation of field selectors
2. **Reusability**: Same builder works for all entities
3. **Extensibility**: Easy to add new field types or operators
4. **Testability**: Builder logic can be unit tested independently
5. **Maintainability**: Field definitions are centralized
6. **Performance**: LINQ expressions compile to efficient MongoDB queries
7. **Flexibility**: Supports complex nested filter groups (one level deep)

## **5\. Error Handling and Logging**

The repository class includes robust error handling and logging to ensure that any issues during database operations are properly logged and handled. The retry policy is configured to handle transient errors, providing resilience against temporary connectivity issues or other transient failures.

## **6\. Retry Policy**

A retry policy using Polly is implemented to handle transient errors during MongoDB operations. The policy retries an operation up to three times with an exponential backoff strategy.

```c
_retryPolicy = policyProvider.CreateMongoConnectionRetryPolicy(
  message => logger.LogWarning(message),
  "An error occurred while accessing MongoDB");
```

## **7\. Conclusion**

The Specification pattern combined with an advanced search architecture and robust MongoDB repository implementation promotes code reusability, maintainability, and separation of concerns.

Key achievements of this implementation:

1. **Encapsulation**: Query logic is cleanly separated into specification classes
2. **Type Safety**: Field definitions provide compile-time validation and IntelliSense support
3. **Extensibility**: New entities can leverage the generic `SearchSpecificationBuilder` without duplicating search logic
4. **Flexibility**: Support for keyword search, complex filters, multi-field sorting, and pagination
5. **Performance**: LINQ expressions compile to efficient MongoDB queries with proper indexing
6. **Maintainability**: Centralized field definitions make it easy to modify search behavior
7. **Testability**: Each component (builder, strategies, specifications) can be unit tested in isolation
8. **Resilience**: Retry policies and comprehensive logging ensure robust operations

The search architecture leverages the Strategy pattern for type-specific filter operations and the Builder pattern for constructing complex specifications, making it straightforward to add new field types, operators, or search capabilities as the application evolves.

This architecture design document outlines the key components and their interactions, providing a comprehensive guide for implementing the Specification pattern with advanced search capabilities in a MongoDB repository.

## **8\. References**

### **Books**

- "Domain-Driven Design: Tackling Complexity in the Heart of Software" by Eric Evans
- "Patterns of Enterprise Application Architecture" by Martin Fowler
- "Clean Architecture: A Craftsman's Guide to Software Structure and Design" by Robert C. Martin

### **Articles and Documentation**

- "Specification Pattern" by Martin Fowler
  - URL: [Martin Fowler's Website](https://martinfowler.com/apsupp/spec.pdf)

- "Specification Pattern in C#" by Vladimir Khorikov
  - URL: [Vladimir Khorikov's Blog](https://enterprisecraftsmanship.com/posts/specification-pattern-c-implementation/)

- "MongoDB.Driver Documentation"
  - URL: [MongoDB .NET Driver Documentation](https://mongodb.github.io/mongo-csharp-driver/)

- "Pagination Best Practices"
  - URL: [Microsoft REST API Guidelines - Pagination](https://github.com/microsoft/api-guidelines/blob/vNext/Guidelines.md#97-pagination)

### **Internal Documentation**

- Corsa API Architecture Instructions (`.github/copilot-instructions.md`)
- ADR-001: API Search and Pagination
- MEP Platform Extensions Documentation

### **Design Patterns**

- "Strategy Pattern" - Used for type-specific filter strategies
- "Builder Pattern" - Used in SearchSpecificationBuilder for fluent API construction
- "Specification Pattern" - Core pattern for encapsulating query logic
- MEP Platform Extensions Documentation
