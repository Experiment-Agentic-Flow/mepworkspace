import { Account } from "./account";

export interface License {
  accounts?: Account[];
  description?: string;
  ecomAdminPortalUrl?: string;
  ecomSource?: string;
  id?: string;
  maxCollaborators?: number;
  maxForms?: number;
  maxInvites?: number;
  maxProjects?: number;
  maxStorage?: number;
  maxUsers?: number;
  mrp?: boolean;
  name?: string;
  orgName?: string;
  ownerId?: string;
  sku?: string;
  statusShare?: boolean;
  subscriptionId?: string;
  type?: string;
  upgradeLink?: string;
  usedInvites?: number;
  usedProjects?: number;
  usedStorage?: number;
}
