export enum ViewTableRowsChangedReason {
    // These kick off filtering
    // View switched
    view = 'view',
    // Added row: If it's filtered by cond, then add it to by val (and checked)
    // Removed row: Remove it from by val
    // TODO: The field of a row is changed like 15 from 30 for between 20 and 40
    rows = 'rows',
    // A cond is added/deleted/updated
    conditions = 'conditions',
    // or changed
    condition = 'condition',
    combinedLikeItems = 'combinedLikeItems',
    // An item is un/checked in by val
    check = 'check',
    // but these don't
    sorts = 'sorts',
    estimate = 'estimate',
    refresh = 'refresh',
    refreshSynchronous = 'refreshSynchronous',
    synchronous = 'synchronous'
}