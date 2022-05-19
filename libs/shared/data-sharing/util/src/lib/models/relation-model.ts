export class Relation {
  constructor(uuid: string = '', targetProfileTrn: string = '') {
    this.uuid = uuid;
    this.targetProfileTrn = targetProfileTrn
  }
  uuid: string = '';
  sourceProfileUuid: string = '';
  sourceProfileType: string = '';
  sourceProfileTrn: string = '';
  targetProfileUuid: string = '';
  targetProfileType: string = '';
  targetProfileTrn: string = '';
  targetRelationName: string = '';
  attributes: string = '';
  deleted: boolean = false;
  createdBy: string = '';
  updatedBy: string = '';
  createdTimeStamp: string = '';
  updatedTimeStamp: string = '';
}