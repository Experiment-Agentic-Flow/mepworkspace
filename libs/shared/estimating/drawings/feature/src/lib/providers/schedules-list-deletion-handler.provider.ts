import { Provider } from '@angular/core';
import { LIST_DELETION_HANDLER } from '@hcworkspace/shared/content/list-management/model';
import { SchedulesListDeletionHandler } from '../services/schedules-list-deletion-handler';

/**
 * Provides the AssembliesListDeletionHandler as a multi-provider for LIST_DELETION_HANDLER
 * This allows list deletion validation specific to assemblies
 */
export function provideSchedulesListDeletionHandler(): Provider {
  return {
    provide: LIST_DELETION_HANDLER,
    useClass: SchedulesListDeletionHandler,
    multi: true,
  };
}
