import { Designation } from "./designation.model";


export class CreateAiDesignationsRequest {
    estimateId: string;
    designations: Designation[];
    listId: string;
}
