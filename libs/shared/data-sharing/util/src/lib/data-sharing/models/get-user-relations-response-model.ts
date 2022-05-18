import { Relation } from "libs/shared/data-sharing/util/src/lib/data-sharing/models/relation-model";

export class GetUserRelationsResponseModel {
  constructor() {
  }
  sortBy: string = '';
  order: string = '';
  relations: Relation[] = [];
}