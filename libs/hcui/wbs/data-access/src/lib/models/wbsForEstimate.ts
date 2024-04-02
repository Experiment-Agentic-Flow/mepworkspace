import { WbsNode } from "@hcworkspace/hcui/wbs/model"
import { WbsReferenceData } from "./wbsReferenceData"

export interface WbsForEstimate {
  wbsEstimateCategories: WbsReferenceData[],
  wbsEstimateTags: WbsNode[]
}
