import { Provider } from '@angular/core';
import { LIST_DELETION_HANDLER } from '@hcworkspace/shared/content/list-management/model';
import { AssembliesListDeletionHandler } from '../services/assemblies-list-deletion-handler';

/**
 * Provides the AssembliesListDeletionHandler as a multi-provider for LIST_DELETION_HANDLER
 * This allows list deletion validation specific to assemblies
 */
export function provideAssembliesListDeletionHandler(): Provider {
  return {
    provide: LIST_DELETION_HANDLER,
    useClass: AssembliesListDeletionHandler,
    multi: true,
  };
}
