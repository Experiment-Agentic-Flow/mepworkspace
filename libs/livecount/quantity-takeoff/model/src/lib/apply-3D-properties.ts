import { PsetDefinition } from "./connect-file-pset-definition-type";

export interface ApplyActivatedProperties {
    estimateId: string;
    activatedProperties: PsetDefinition[];
}