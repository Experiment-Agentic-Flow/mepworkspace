import { WbsMetadata } from "libs/hcui/wbs/model/src/lib/models/wbs-metadata";

/**
 * Create line item context
 */
export interface CreateComponentLineItemContext {
    annotationGroupId?: string;
    annotationId?: string;
    drawingId?: string;
    estimateId: string;
    id: string;
    isAutomaticFitting?: boolean;
    quantity: number;
    wbsMetadata: Record<string, WbsMetadata>;
    workBreakdown1?: string;
    workBreakdown2?: string;
    workBreakdown3?: string;
    workBreakdown4?: string;
    workBreakdown5?: string;
    workBreakdown6?: string;
}
