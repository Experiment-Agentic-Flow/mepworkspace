export interface License {
  id: string;
  productSku: string;
  organizationId: string;
  uuid: string;
  leaseToken: string;
  expires: Date;
  refreshExpiration: Date;
  issuedAt: Date;
  lastTeklaValidation: Date
}
