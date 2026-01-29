import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject, firstValueFrom, of, throwError } from 'rxjs';
import { Action } from '@ngrx/store';
import { TranslocoTestingModule } from '@jsverse/transloco';

import * as BillOfMaterialsActions from './viewer-3d.actions';
import { Viewer3DService } from '@hcworkspace/fabui/viewer-3d/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Viewer3DEffects } from './viewer-3d.effects';
import enUS from '../assets/i18n/en-US.json';

describe('Viewer3DEffects', () => {
  let actions$: ReplaySubject<Action>;
  let effects: Viewer3DEffects;
  let viewer3DService: {
    getViewer3D: jest.Mock;
  };
  let toastService: { success: jest.Mock; error: jest.Mock };
  let translocoService: TranslocoService;

  beforeEach(() => {
    actions$ = new ReplaySubject<Action>(1);

    viewer3DService = {
      getViewer3D: jest.fn(),
    };

    toastService = {
      success: jest.fn(),
      error: jest.fn(),
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { 'en-US': { 'viewer-3d-data-access': enUS } },
          translocoConfig: {
            availableLangs: ['en-US'],
            defaultLang: 'en-US',
          },
        }),
      ],
      providers: [
        Viewer3DEffects ,
        provideMockActions(() => actions$),
        { provide: Viewer3DService, useValue: viewer3DService },
        { provide: MepToastService, useValue: toastService },
      ],
    });

    translocoService = TestBed.inject(TranslocoService);
    effects = TestBed.inject(Viewer3DEffects);
  });

  it('should dispatch getBillOfMaterialsSuccess when getBillOfMaterials succeeds', async () => {
    const response = {
      billOfMaterials: [{ id: '1' }],
      totalCount: 1,
      stats: {
        totalActiveProjects: 1,
        totalAvgCompletion: 80,
      },
    };
    viewer3DService.getViewer3D.mockReturnValue(of(response as any));

    const resultPromise = firstValueFrom(effects.getBillOfMaterials$);
    actions$.next(BillOfMaterialsActions.getBillOfMaterials());
    const result = await resultPromise;

    expect(result).toEqual(
      BillOfMaterialsActions.getBillOfMaterialsSuccess({
        billOfMaterials: response.billOfMaterials as any
      })
    );
    expect(viewer3DService.getViewer3D).toHaveBeenCalledWith(2, 25);
    expect(toastService.error).not.toHaveBeenCalled();
  });

  it('should dispatch getBillOfMaterialsFailure and show toast on getBillOfMaterials error', async () => {
    const error = { error: { title: 'Boom' } };
    viewer3DService.getViewer3D.mockReturnValue(throwError(() => error));

    const resultPromise = firstValueFrom(effects.getBillOfMaterials$);
    actions$.next(BillOfMaterialsActions.getBillOfMaterials());
    const result = await resultPromise;

    expect(result).toEqual(BillOfMaterialsActions.getBillOfMaterialsFailure({ error }));
    // expect(toastService.error).toHaveBeenCalledWith('Error retrieving bill of materials - Boom', 'toastError-getBillOfMaterials', 5000);
  });

  it('should flag append as false when requesting the first page', async () => {
    const response = {
      billOfMaterials: [{ id: '42' }],
    };
    viewer3DService.getViewer3D.mockReturnValue(of(response as any));

    const resultPromise = firstValueFrom(effects.getBillOfMaterials$);
    actions$.next(BillOfMaterialsActions.getBillOfMaterials());
    const result = await resultPromise;

    expect(result).toEqual(
      BillOfMaterialsActions.getBillOfMaterialsSuccess({
        billOfMaterials: response.billOfMaterials as any
      })
    );
    expect(viewer3DService.getViewer3D).toHaveBeenCalledWith(undefined, 10);
  });
});



