import { NgModule } from '@angular/core';
import { LIST_DELETION_HANDLER } from '@hcworkspace/shared/content/list-management/model';
import { AssembliesListDeletionHandler } from './services/assemblies-list-deletion-handler';

@NgModule({
  providers: [
    {
      provide: LIST_DELETION_HANDLER,
      useClass: AssembliesListDeletionHandler,
      multi: true,
    },
  ],
})
export class SharedAssembliesFeatureModule {}
