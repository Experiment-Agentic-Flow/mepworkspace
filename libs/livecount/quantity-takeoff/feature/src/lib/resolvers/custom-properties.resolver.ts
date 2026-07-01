import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Observable, map, merge, take } from 'rxjs';
import { CustomPropertiesFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';

/**
 * Resolves custom properties before the route activates.
 *
 * The resolver itself is not required for displaying custom properties — they are loaded
 * independently via the CustomPropertiesFacade subscription in the component. However,
 * getAllApplicableColumns() in TakeoffItemGridConfig is called during grid initialisation
 * (initializeConfigurations), which runs synchronously inside the route lifecycle. Custom
 * properties must therefore be available in the store before that point so the correct
 * column configuration is built on first render.
 *
 * The resolver dispatches loadCustomProperties and waits for either success or failure
 * before allowing navigation to proceed, ensuring the store is populated in time.
 */
export const CustomPropertiesResolver: ResolveFn<boolean> = (): Observable<boolean> => {
  const customPropertiesFacade = inject(CustomPropertiesFacade);

  customPropertiesFacade.loadCustomProperties();

  return merge(
    customPropertiesFacade.loadCustomPropertiesSuccess$,
    customPropertiesFacade.loadCustomPropertiesFailure$
  ).pipe(
    take(1),
    map(() => true)
  );
};
