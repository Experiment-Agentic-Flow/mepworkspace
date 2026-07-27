/** A merged takeoff item with full data for merge operations. 
 *  Display only description (+ subtitle based on origin) in dropdown.
 */
export interface IMergedTakeoffItem {
  id: string;                          // GUID
  estimateId: string;
  description: string;                 // editable header name / itemDescription
  itemType: string;                    // available for grid display after merge
  subtitle: string;                    // computed: "Custom Item" or model name (for dropdown)
  propertyOverrides: object[];          // placeholder for future property override data
  claimedElements: object[];            // 3D-only claimed elements
}
