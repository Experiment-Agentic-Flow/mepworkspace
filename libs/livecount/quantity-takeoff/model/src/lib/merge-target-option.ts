/**
 * A merge target option shown in the merge dialog's "existing item" dropdown — display data only.
 * Distinct from the persisted `IMergedTakeoffItem` domain model.
 */
export interface IMergeTargetOption {
  id: string; // maps to the source parent's id; the dropdown's value
  description: string; // editable header name / itemDescription, shown as the dropdown label
  subtitle: string; // computed: "Custom item" or the resolved model name
}
