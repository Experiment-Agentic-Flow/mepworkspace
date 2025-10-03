/*
 * Edge & Failure Scenario Catalog for LinkedMeasurementsService
 * -------------------------------------------------------------
 * This file enumerates the scenarios to be (or already) covered by unit tests.
 * As scenarios are implemented in specs, mark them status = 'done'.
 * New scenarios discovered during implementation should be appended with status = 'todo'.
 */

export interface LinkedMeasurementsTestCase {
  id: string;                   // Stable identifier (e.g. A1, C3, etc.)
  group: string;                // Logical group (A: Early Exit, B: Measurement Retrieval, ...)
  title: string;                // Short description
  description: string;          // Detailed notes / expectations
  status: 'todo' | 'done';      // Implementation progress
  notes?: string;               // Optional extra info
}

export const linkedMeasurementsTestCases: LinkedMeasurementsTestCase[] = [
  // A. Early Exit / Input Validation
  { id: 'A1', group: 'A', title: 'Empty estimate items', description: 'Returns empty itemsWithOutOfSyncMeasurements.', status: 'done', notes: 'Already covered in spec.' },
  { id: 'A2', group: 'A', title: 'No linked annotations', description: 'All passes lack annotationId so result is empty.', status: 'done', notes: 'Implemented as test A2 in spec.' },
  { id: 'A3', group: 'A', title: 'Measurements or units retrieval error', description: 'measurementsApi or unitRepository observable errors -> stream errors (catchError path).', status: 'done', notes: 'Implemented with two tests: measurements failure & units failure.' },

  // B. Measurement Retrieval & Mapping
  { id: 'B1', group: 'B', title: 'Annotation id not found', description: 'Missing measurement yields failureReason = linked annotation not found.', status: 'done', notes: 'Implemented as test B1.' },
  { id: 'B2', group: 'B', title: 'Measurement flagged unlinked', description: 'isLinked === false logs warning but still processed.', status: 'done', notes: 'Implemented; warns and updates.' },
  { id: 'B3', group: 'B', title: 'Same measurement reused', description: 'Two pass values referencing same measurement update consistently.', status: 'done', notes: 'Implemented with shared measurement m1 for L1 & L2.' },
  { id: 'B4', group: 'B', title: 'Mixed updated & unchanged', description: 'Only changed pass values appear (different unit types).', status: 'done', notes: 'Partially covered by existing multi-item tests; extend for count/area/length variety.' },

  // C. Unit & Conversion Failures
  { id: 'C1', group: 'C', title: 'Unknown pass unit', description: 'Unit code not found -> failureReason pass unit not recognized.', status: 'done', notes: 'Implemented test C1: unknown unit mysteryUnit leads to failure & no evaluation.' },
  { id: 'C2', group: 'C', title: 'Zero value length', description: 'Length expected but measurement.length == 0 -> zero-value failure.', status: 'done', notes: 'Implemented test C2: length=0 triggers zero-value failureReason.' },
  { id: 'C3', group: 'C', title: 'Zero value area', description: 'Area expected but measurement.area == 0 -> zero-value failure.', status: 'done', notes: 'Implemented test C3: area=0 triggers zero-value failureReason.' },
  { id: 'C4', group: 'C', title: 'Zero value count', description: 'Count expected but measurement.count == 0 -> zero-value failure.', status: 'done', notes: 'Implemented test C4: count=0 triggers zero-value failureReason.' },

  // D. Formula Retrieval Failures
  { id: 'D1', group: 'D', title: 'Formula repository error', description: 'getById throws -> pass formula null + retrieval failureReason.', status: 'done', notes: 'Implemented D1: repo error triggers failureReason, no evaluation.' },
  { id: 'D2', group: 'D', title: 'Assembly header formula retrieval error', description: 'assemblyFormulaRepository.getAssemblyFormulaById throws.', status: 'done', notes: 'Implemented D2: header retrieval throw sets failureReason.' },
  { id: 'D3', group: 'D', title: 'Assembly member formula retrieval error', description: 'getAssemblyMemberFormulaById throws.', status: 'done', notes: 'Implemented D3: member retrieval throw sets failureReason.' },
  { id: 'D4', group: 'D', title: 'Partial retrieval failure', description: 'One pass retrieval fails, another succeeds.', status: 'done', notes: 'Implemented D4: mixed success, one evaluated, one failureReason.' },

  // E. Formula Evaluation Failures
  { id: 'E1', group: 'E', title: 'Evaluation throws', description: 'evaluateFormula throws -> failureReason evaluation failure.', status: 'done', notes: 'Implemented E1: thrown error leads to failureReason and no result.' },
  { id: 'E2', group: 'E', title: 'Result has errors', description: 'errors[] populated -> failureReason includes error messages.', status: 'done', notes: 'Implemented E2: errors[] sets failureReason, no updatedPassResult.' },
  { id: 'E3', group: 'E', title: 'Result has user errors', description: 'userErrorMessages[] -> appended to failureReason.', status: 'done', notes: 'Implemented E3: user errors appended.' },
  { id: 'E4', group: 'E', title: 'Result has user warnings', description: 'userWarningMessages[] -> appended (still considered failure).', status: 'done', notes: 'Implemented E4: warnings appended.' },
  { id: 'E5', group: 'E', title: 'Null evaluation result', description: 'Observable emits null -> failureReason unknown error.', status: 'done', notes: 'Implemented E5: null result -> Unknown error failureReason.' },
  { id: 'E6', group: 'E', title: 'Only userErrorMessages present', description: 'No errors[]; verify failureReason does not start with undefined.', status: 'done', notes: 'Implemented E6.' },
  { id: 'E7', group: 'E', title: 'Only userWarningMessages present', description: 'No errors[] or userErrorMessages; failureReason formatting valid.', status: 'done', notes: 'Implemented E7.' },
  { id: 'E8', group: 'E', title: 'Errors + user errors + warnings', description: 'All three combined; concatenation order & formatting correct.', status: 'done', notes: 'Implemented E8: combined formatting.' },

  // F. Mixed Success/Failure Aggregation
  { id: 'F1', group: 'F', title: 'One pass fails retrieval another succeeds', description: 'FailureReason only on failing pass; success updated.', status: 'todo' },
  { id: 'F2', group: 'F', title: 'Out-of-sync pass evaluation failure', description: 'Pass remains present with failureReason no updated result.', status: 'todo' },
  { id: 'F3', group: 'F', title: 'Multiple items some all fail some succeed', description: 'All items returned with their respective statuses.', status: 'todo' },

  // G. Concurrency / Ordering
  { id: 'G1', group: 'G', title: 'Formula retrieval concurrency > limit', description: '6+ passes ensure none dropped.', status: 'done', notes: 'Implemented G1: 6 passes retrieval all updated.' },
  { id: 'G2', group: 'G', title: 'Evaluation concurrency > limit', description: '6+ evaluations ensure all processed.', status: 'done', notes: 'Implemented G2: 6 evaluations all updated.' },
  { id: 'G3', group: 'G', title: 'Interleaved failures with concurrency', description: 'Random failures do not break ordering or completeness.', status: 'done', notes: 'Implemented G3: retrieval fail (2), eval throw (3), eval errors (5), others succeed.' },

  // H. Pass Value Update Edge Cases
  { id: 'H1', group: 'H', title: 'Updated measurementValue null', description: 'Zero-value failure -> evaluation uses original pass value.', status: 'todo' },
  { id: 'H2', group: 'H', title: 'Multiple updated pass values in single pass', description: 'All appear in updatedPassValues list.', status: 'todo' },
  { id: 'H3', group: 'H', title: 'Variable values use original when updated is null', description: 'Spy evaluateFormula arg list to confirm original pass values used when updatedMeasurementValue null.', status: 'todo' },

  // I. Auto Formula Handling
  { id: 'I1', group: 'I', title: 'Auto formula id path', description: 'Formula.isAutoFormulaId true -> createAutoFormula used.', status: 'done', notes: 'Implemented I1: autoformula:ft created & evaluated; repo not called.' },
  { id: 'I2', group: 'I', title: 'Auto + standard retrieval failure', description: 'Auto formula success; standard fails gracefully.', status: 'done', notes: 'Implemented I2: auto success, regular-formula retrieval failureReason.' },
  { id: 'I3', group: 'I', title: 'Auto formula evaluation failure', description: 'Auto formula retrieved then evaluation throws.', status: 'done', notes: 'Implemented I3: evaluation throw sets failureReason.' },

  // J. Assembly Mixed Cases
  { id: 'J1', group: 'J', title: 'Member formula fails header succeeds', description: 'Member has failureReason; header updated.', status: 'done', notes: 'Implemented J1: member retrieval failure, header updated.' },
  { id: 'J2', group: 'J', title: 'Header evaluation fails members succeed', description: 'Header has failureReason, members updated.', status: 'done', notes: 'Implemented J2: header eval throw, member success.' },
  { id: 'J3', group: 'J', title: 'Header unchanged members changed', description: 'Only members returned.', status: 'done', notes: 'Implemented J3: header unchanged so excluded.' },
  { id: 'J4', group: 'J', title: 'Header changed members unchanged', description: 'Only header returned.', status: 'done', notes: 'Implemented J4: member unchanged so excluded.' },
  { id: 'J5', group: 'J', title: 'Assembly member formula retrieval success but evaluation failure', description: 'Member entry with failureReason evaluation; header success.', status: 'done', notes: 'Implemented J5: member eval failure, header success.' },

  // K. Defensive / Unexpected States
  { id: 'K1', group: 'K', title: 'Pass with empty values', description: 'No crash; pass not flagged if no out-of-sync values.', status: 'done', notes: 'Implemented K1: empty pass results in no itemsWithOutOfSync.' },
  { id: 'K2', group: 'K', title: 'All zero measurement for pass', description: 'Triggers zero-value failureReason.', status: 'done', notes: 'Implemented K2: zero length triggers failureReason on pass value.' },
  { id: 'K3', group: 'K', title: 'Service invoked twice idempotent', description: 'Same inputs produce same outputs; no mutation.', status: 'done', notes: 'Implemented K3: compared first & second results with helper.' },
  { id: 'K4', group: 'K', title: 'Pass without formulaId non-assembly item', description: 'Out-of-sync pass value but no formula path -> pass ends with no updatedPassResult and no failureReason.', status: 'done', notes: 'Implemented K4: updated pass value captured, no evaluation, failureReason null.' },

  // L. Finalize / Logging (Optional)
  { id: 'L1', group: 'L', title: 'Finalize executes after error', description: 'Spy on finalize log even when upstream error thrown.', status: 'todo' },
];

/* Utility to mark a test case as done (can be used inside future specs if desired)
export function markCaseDone(id: string) {
  const tc = linkedMeasurementsTestCases.find(c => c.id === id);
  if (tc) tc.status = 'done';
}
*/
