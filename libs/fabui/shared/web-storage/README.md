# fabui-shared-web-storage

Reusable, typed web storage contexts for FabUI.

## Usage

```typescript
import { WebStorageBehavior, WebStorageContext } from '@hcworkspace/fabui/shared/web-storage/model';
import { WebStorageService } from '@hcworkspace/fabui/shared/web-storage/data-access';

interface UserFilterState {
  search: string;
  page: number;
}

const USER_FILTER_CONTEXT: WebStorageContext<UserFilterState> = {
  key: 'projects.project-list.filter',
  behavior: WebStorageBehavior.Hybrid,
};

// Inject in a component or service
constructor(private readonly storage: WebStorageService) {}

saveFilter(state: UserFilterState) {
  this.storage.set(USER_FILTER_CONTEXT, state);
}

loadFilter() {
  return this.storage.get(USER_FILTER_CONTEXT);
}
```

## Configuration

Register contexts and optional key prefix in the app module:

```typescript
import { FabuiWebStorageDataAccessModule } from '@hcworkspace/fabui/shared/web-storage/data-access';
import { WebStorageBehavior, WebStorageContext } from '@hcworkspace/fabui/shared/web-storage/model';

const CONTEXTS: WebStorageContext<unknown>[] = [
  {
    key: 'projects.project-list.filter',
    behavior: WebStorageBehavior.Hybrid,
  },
];

@NgModule({
  imports: [
    FabuiWebStorageDataAccessModule.forRoot({
      contexts: CONTEXTS,
      keyPrefix: 'fabui.'
    })
  ]
})
export class AppModule {}
```
