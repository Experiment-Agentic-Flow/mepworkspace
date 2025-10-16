import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, GuardResult, Router, UrlTree } from '@angular/router';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { MockService } from 'ng-mocks';
import { canActivateWithActiveDrawings } from './with-active-drawings.guard';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

describe('canActivateWithActiveDrawings', () => {
  let drawingsApi: DrawingsApi;
  let router: Router;

  beforeEach(() => {
    drawingsApi = MockService(DrawingsApi, {
      get allActiveDrawings() {
        return signal([] as Drawing[]);
      },
    });

    router = MockService(Router, {
      parseUrl: (url) => {
        return {
          toString: () => url,
        } as UrlTree;
      },
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: Router, useValue: router },
      ],
    });
  });

  it('should activate, when drawings were uploaded', async () => {
    const next = {
      data: {
        redirectTo: 'drawings',
      } as any,
    } as ActivatedRouteSnapshot;
    jest
      .spyOn(drawingsApi, 'allActiveDrawings')
      .mockImplementation(signal([{ id: 'drawing-id', isDigitalDrawing: false }] as Drawing[]));

    const result = await TestBed.runInInjectionContext(
      () => canActivateWithActiveDrawings(next, undefined) as GuardResult
    );

    expect(result).toBe(true);
  });

  it('should not activate, when drawings were not uploaded', async () => {
    const next = {
      data: {
        drawingsGuard: { redirectTo: 'drawings-fake' },
      } as any,
    } as ActivatedRouteSnapshot;
    jest.spyOn(drawingsApi, 'allActiveDrawings').mockImplementation(signal([] as Drawing[]));

    const result = await TestBed.runInInjectionContext(
      () => canActivateWithActiveDrawings(next, undefined) as GuardResult
    );

    expect((result as UrlTree).toString()).toEqual('drawings-fake');
  });

  [
    {
      data: undefined,
    } as ActivatedRouteSnapshot,
    {
      data: {
        estimatesGuard: undefined,
      },
    },
    {
      data: {
        estimatesGuard: { redirectTo: undefined },
      },
    },
  ].forEach((next: ActivatedRouteSnapshot) => {
    it('should not activate, when next data is undefined', async () => {
      jest.spyOn(drawingsApi, 'allActiveDrawings').mockImplementation(signal([] as Drawing[]));

      const result = await TestBed.runInInjectionContext(
        () => canActivateWithActiveDrawings(next, undefined) as GuardResult
      );

      expect((result as UrlTree).toString()).toEqual(undefined);
    });
  });
});
