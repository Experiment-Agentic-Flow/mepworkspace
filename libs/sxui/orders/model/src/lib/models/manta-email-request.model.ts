export class FromDetails {
  fromAddress: string;
  fromName: string;
}

export class MantaEmailRequestModel {
  subject: string;
  htmlContent: string;
  fromDetails?: FromDetails;
}
