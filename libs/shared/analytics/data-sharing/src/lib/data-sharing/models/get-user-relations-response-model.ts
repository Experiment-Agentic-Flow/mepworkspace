import { Relation } from "libs/shared/analytics/data-sharing/src/lib/data-sharing/models/relation-model";

export class GetUserRelationsResponseModel {
  constructor() {
  }
  sortBy: string = '';
  order: string = '';
  relations: Relation[] = [];
}