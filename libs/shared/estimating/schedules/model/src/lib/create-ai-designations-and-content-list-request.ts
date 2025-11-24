import { Designation } from "@hcworkspace/shared/estimating/schedules/model";

export class CreateAiDesignationsAndContentListRequest {
  categories: string[];
  description: string;
  entityId: string;
  parentId: string;
  estimateId: string;
  designations: Designation[];
  correlationId: string;
  drawingId: string;
}
