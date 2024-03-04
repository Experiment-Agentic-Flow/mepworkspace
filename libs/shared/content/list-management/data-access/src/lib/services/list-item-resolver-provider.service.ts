import { Inject, Injectable } from '@angular/core';
import { ScopeService } from './scope.service';
import { CONTENT_LIST_ITEM_RESOLVER, ContentListItemResolver } from '@hcworkspace/shared/content/list-management/model';

@Injectable({
  providedIn: 'root',
})
export class ListItemResolverProvider {
  constructor(
    private scopeService: ScopeService,
    @Inject(CONTENT_LIST_ITEM_RESOLVER) private itemResolvers: ContentListItemResolver[]
  ) {}

  getCurrentResolver(): ContentListItemResolver {
    const resolver = this.itemResolvers.find((resolver) => resolver.scope === this.scopeService.scope);
    if (!resolver) {
      throw new Error(
        `Item resolver for current scope '${this.scopeService.scope}' was not found. 
            Check a resolver has been registered using the token: CONTENT_LIST_ITEM_RESOLVER`
      );
    }
    return resolver;
  }
}
