export class GetProfileResponseModel {
  constructor(trn: string) {
    this.trn = trn
  }
  requestStatusUrl: string = '';
  trn: string = '';
  uuid: string = '';
}