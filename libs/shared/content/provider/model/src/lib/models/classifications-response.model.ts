export interface ClassificationsResponse {
    classifyBy: string,
    classifications: {
        itemCount: number;
        totalPages: number;
        totalItems: number;
        items: string[];
        pageNumber: number;
        pageSize: number;
    }
  }
  