export class FromDetails {
  fromAddress: string;
  fromName: string;
  tenantName: string;
}

export class MantaEmailRequestModel {
  subject: string;
  textContent: string;
  fromDetails?: FromDetails;
}
