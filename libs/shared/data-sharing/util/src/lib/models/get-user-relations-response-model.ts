import { Relation } from "libs/shared/data-sharing/util/src/lib/models/relation-model";

export class GetUserRelationsResponseModel {
  constructor() {
  }
  data: Relation[] = [];
  meta: any[] = [];
}