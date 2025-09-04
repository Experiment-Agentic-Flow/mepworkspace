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
  ) {}

  getCurrentHandler(): ListDeletionHandler {
    const listDeletionHandler = this.listDeletionHandlers.find((handler) => handler.scope === this.scopeService.scope);
    if (!listDeletionHandler) {
      throw new Error(
        `List deletion handler for current scope '${this.scopeService.scope}' was not found.
            Check a handler has been registered using the token: LIST_DELETION_HANDLER`
      );
    }
    return listDeletionHandler;
  }
}
