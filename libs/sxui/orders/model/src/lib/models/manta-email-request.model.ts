export class FromDetails {
  fromAddress: string;
  fromName: string;
  tenantName: string;
}

export class MantaEmailRequestModel {
  contactEmails: string[];
  subject: string;
  textContent: string;
  fromDetails?: FromDetails;
}