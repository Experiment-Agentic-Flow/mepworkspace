import { Observable } from "rxjs";
import { Entity } from "../util/element-model";

export interface IContentProviderService {
  getComponents(ids: string[]): Observable<Entity[]>
}