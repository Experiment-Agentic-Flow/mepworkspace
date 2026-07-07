/**
 * Whether a Work Package can be chosen as the target when creating an Assembly.
 * Product rule: all lifecycle statuses except `Complete` are assignable.
 */
export function isAssignableWorkPackage(status: string | undefined): boolean {
  return status !== 'Completed';
}
