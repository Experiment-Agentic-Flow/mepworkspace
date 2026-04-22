import { Provider } from '@angular/core';
import { WEB_STORAGE_SCOPE, WebStorageBehavior, WebStorageContext } from '@hcworkspace/fabui/shared/web-storage/model';

// Implement PROJECTS specific WebStorageContext models and add them to the projectsWebStorageScopeProviders
// Register them with WEB_STORAGE_SCOPE multi-token
// See libs/fabui/shared/web-storage/README.md for the implementation pattern
export const projectsWebStorageScopeProviders: Provider[] = [];
