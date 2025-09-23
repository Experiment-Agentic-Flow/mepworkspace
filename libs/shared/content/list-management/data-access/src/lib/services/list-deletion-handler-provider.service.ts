import { Inject, Injectable } from '@angular/core';
import { ScopeService } from './scope.service';
import { LIST_DELETION_HANDLER, ListDeletionHandler } from '@hcworkspace/shared/content/list-management/model';

@Injectable({
  providedIn: 'root',
})
export class ListDeletionHandlerProvider {
  constructor(
    private scopeService: ScopeService,
    @Inject(LIST_DELETION_HANDLER) private listDeletionHandlers: ListDeletionHandler[]
  ) {
    this.listDeletionHandlers = listDeletionHandlers || [];
  }

  getCurrentHandler(): ListDeletionHandler {
    return this.listDeletionHandlers.find((handler) => handler.scope === this.scopeService.scope);
  }
}
