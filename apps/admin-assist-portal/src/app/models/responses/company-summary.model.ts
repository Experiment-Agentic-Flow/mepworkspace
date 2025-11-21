import { CivicAddress } from "./civic-address.model";
import { Phone } from "./phone.model";
import { User } from "./user.model";

export interface CompanySummary {
    companyId: string;
    tsoCompanyId: number;
    tsoParentCompanyId: number;
    companyName: string;
    companyStatus: string;
    companyType: string;
    companySubtype: string;
    companyHierarchyLevel: string;
    companyBranchCode: string;
    billingAddress: CivicAddress;
    shippingAddress: CivicAddress;
    phones: Array<Phone>;
    users: Array<User>;
}