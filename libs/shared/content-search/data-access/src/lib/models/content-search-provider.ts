import { Observable } from "rxjs";

export interface ContentSearchProvider {
  runSearchQuery(searchTerm: string): Observable<any[]>; 
}

