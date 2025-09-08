import { Designation } from "./designation.model";

export class CreateAiDesignationsRequest {
    estimateId: string;
    correlationId?: string;
    listId: string;
    designations: Designation[]
}
