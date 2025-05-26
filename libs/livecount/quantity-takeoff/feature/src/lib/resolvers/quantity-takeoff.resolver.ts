import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { firstValueFrom, } from 'rxjs';
import { filter, take } from 'rxjs/operators';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';

/**
 * Resolver that ensures models data is downloaded and processed before allowing navigation.
 *
 * Sequential flow:
 * 1. Wait for models to be loaded
 * 2. Get the models data
 * 3. Download connect models data
 * 4. Wait for download to complete
 * 5. If download succeeded, process the connect file data
 * 6. Wait for processing to complete and resolve
 */
export const QuantityTakeoffResolver: ResolveFn<boolean> = async () => {
  const modelsApi = inject(ModelsApi);
  const quantityTakeoffManagerFacade = inject(QuantityTakeoffManagerFacade);

  try {
    // 1. Wait for models to be loaded
    await firstValueFrom(
      modelsApi.modelsLoaded$.pipe(
        filter(loaded => loaded === true),
        take(1)
      )
    );

    // 2. Get the models data
    const models = await firstValueFrom(modelsApi.models$.pipe(take(1)));

    // 3. Download connect models data
    quantityTakeoffManagerFacade.downloadConnectModelsData(models);

    // 4. Wait for download to complete
    const downloadSuccess = await firstValueFrom(
      quantityTakeoffManagerFacade.connectModelsDownloaded$.pipe(
        filter(downloaded => downloaded !== null && downloaded !== undefined),
        take(1)
      )
    );

    // 5. If download was not successful, return false
    if (!downloadSuccess) {
      return false;
    }

    // 6. Process the downloaded data
    quantityTakeoffManagerFacade.processConnectFilesData(models);

    // 7. Wait for processing to complete and return result
    const processSuccess = await firstValueFrom(
      quantityTakeoffManagerFacade.connectFilesDataProcessed$.pipe(
        filter(processed => processed !== null && processed !== undefined),
        take(1)
      )
    );

    return processSuccess;
  } catch (error) {
    console.error('Error in QuantityTakeoffResolver:', error);
    return false; // Return false on error to block navigation
  }
};