export class FromDetails {
  fromAddress: string;
  fromName: string;
  contractorName: string;
  requestorName: string;
}

export class OrderEmailRequestModel {
  subject: string;
  htmlContent: string;
  fromDetails?: FromDetails;
}
