export interface McaaAuthDetails {
  mcaaToken: string;
  mcaaLinkDate: Date;
  mcaaTokenExpired: boolean;
  invalidMcaaToken?: boolean;
}