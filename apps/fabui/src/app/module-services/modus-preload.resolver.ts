import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { from } from 'rxjs';
import { ModusPreloadService } from './modus-preload.service';

/**
 * Blocks navigation until all modus web component chunks are downloaded and
 * initialized. The first route that activates pays the loading cost; every
 * subsequent navigation resolves instantly from the cached promise.
 *
 * Angular resolvers run after the route's lazy Angular chunk loads but before
 * the component is instantiated, so the page always renders fully styled.
 */
export const modusPreloadResolver: ResolveFn<void> = () => {
  return from(inject(ModusPreloadService).preloadAll());
};
