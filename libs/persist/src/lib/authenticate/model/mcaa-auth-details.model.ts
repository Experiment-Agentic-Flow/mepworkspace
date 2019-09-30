export interface McaaAuthDetails {
  mcaaToken: string;
  mcaaLinkDate: Date;
  mcaaTokenExpired: boolean;
  mcaaTokenInvalid?: boolean;
}