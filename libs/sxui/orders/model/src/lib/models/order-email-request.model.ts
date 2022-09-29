export class FromDetails {
  fromAddress: string;
  fromName: string;
}

export class OrderEmailRequestModel {
  subject: string;
  htmlContent: string;
  fromDetails?: FromDetails;
}
