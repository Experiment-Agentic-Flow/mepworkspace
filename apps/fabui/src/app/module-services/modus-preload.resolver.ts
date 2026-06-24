import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { from } from 'rxjs';
import { ModusPreloadService } from './modus-preload.service';

/**
 * All modus web component chunks are downloaded and initialized when the browser is idle.
 * The first route that activates triggers the preloading.
 * Every subsequent navigation resolves instantly from the cached promise.
 */
export const modusPreloadResolver: ResolveFn<void> = () => {
  return from(inject(ModusPreloadService).preloadAll());
};
