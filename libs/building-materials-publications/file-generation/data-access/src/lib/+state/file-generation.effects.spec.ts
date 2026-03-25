import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of, throwError } from 'rxjs';

import * as FileGenerationActions from './file-generation.actions';
import { FileGenerationEffects } from './file-generation.effects';
import { FileGenerationService } from '../services/file-generation/file-generation.service';
import { Manufacturer, PublicationType } from '@hcworkspace/building-materials-publications/file-generation/model';

describe('FileGenerationEffects', () => {
  let actions$: Observable<Action>;
  let effects: FileGenerationEffects;
  let fileGenerationService: {
    getPublicationTypes: jest.Mock;
    getManufacturers: jest.Mock;
  };

  const publicationTypes: PublicationType[] = [
    {
      publicationKey: 1,
      shortName: 'ED',
      name: 'Electrical Distributor Price Directory',
    },
    {
      publicationKey: 2,
      shortName: 'ES',
      name: 'Electrical Supplies Price Directory',
    },
  ];

  const manufacturers: Manufacturer[] = [
    {
      id: '0',
      publicationType: 'ED',
      formatName: 'ED General',
      fieldSetName: 'ED General',
      section: '360',
      page: 20,
      manufacturerName: 'Sea Gulloln',
      subtitle: '',
      manufacturerUCC: '785652',
      tscZone: '0',
      manufacturerZone: '802',
      issueDate: '03/07/2026',
    },
  ];

  beforeEach(() => {
    fileGenerationService = {
      getPublicationTypes: jest.fn(),
      getManufacturers: jest.fn(),
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        FileGenerationEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        {
          provide: FileGenerationService,
          useValue: fileGenerationService,
        },
      ],
    });

    effects = TestBed.inject(FileGenerationEffects);
  });

  describe('init$', () => {
    it('should dispatch loadFileGenerationSuccess on successful init', (done) => {
      actions$ = new Observable((observer) => {
        observer.next(FileGenerationActions.fileGenerationInit());
        observer.complete();
      });

      effects.init$.subscribe((action) => {
        expect(action).toEqual(FileGenerationActions.loadFileGenerationSuccess({ fileGeneration: [] }));
        done();
      });
    });

    it('should dispatch loadFileGenerationFailure and log error when actions$ stream errors', (done) => {
      const mockError = 'Test error';
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      actions$ = new Observable((observer) => {
        observer.error(mockError);
      });

      effects.init$.subscribe({
        next: (action) => {
          expect(consoleErrorSpy).toHaveBeenCalledWith('Error', mockError);
          expect(action).toEqual(FileGenerationActions.loadFileGenerationFailure({ error: mockError }));
          consoleErrorSpy.mockRestore();
          done();
        },
        error: (error) => {
          consoleErrorSpy.mockRestore();
          done.fail('Should not error, should catch and dispatch failure action');
        },
      });
    });
  });

  describe('loadPublicationTypes$', () => {
    it('should dispatch loadPublicationTypesSuccess when service call succeeds', (done) => {
      fileGenerationService.getPublicationTypes.mockReturnValue(of(publicationTypes));

      actions$ = of(FileGenerationActions.loadPublicationTypes());

      effects.loadPublicationTypes$.subscribe((action) => {
        expect(fileGenerationService.getPublicationTypes).toHaveBeenCalledTimes(1);
        expect(action).toEqual(FileGenerationActions.loadPublicationTypesSuccess({ publicationTypes }));
        done();
      });
    });

    it('should dispatch loadPublicationTypesFailure with service error message', (done) => {
      fileGenerationService.getPublicationTypes.mockReturnValue(
        throwError(() => ({ message: 'Service failed to load publication types' }))
      );

      actions$ = of(FileGenerationActions.loadPublicationTypes());

      effects.loadPublicationTypes$.subscribe((action) => {
        expect(action).toEqual(
          FileGenerationActions.loadPublicationTypesFailure({ error: 'Service failed to load publication types' })
        );
        done();
      });
    });

    it('should dispatch loadPublicationTypesFailure with fallback message when error message is missing', (done) => {
      fileGenerationService.getPublicationTypes.mockReturnValue(throwError(() => ({ status: 500 })));

      actions$ = of(FileGenerationActions.loadPublicationTypes());

      effects.loadPublicationTypes$.subscribe((action) => {
        expect(action).toEqual(
          FileGenerationActions.loadPublicationTypesFailure({ error: 'Failed to load publication types' })
        );
        done();
      });
    });
  });

  describe('loadManufacturers$', () => {
    it('should dispatch loadManufacturersSuccess when service call succeeds', (done) => {
      fileGenerationService.getManufacturers.mockReturnValue(of(manufacturers));

      actions$ = of(FileGenerationActions.loadManufacturers());

      effects.loadManufacturers$.subscribe((action) => {
        expect(fileGenerationService.getManufacturers).toHaveBeenCalledTimes(1);
        expect(action).toEqual(FileGenerationActions.loadManufacturersSuccess({ manufacturers }));
        done();
      });
    });

    it('should dispatch loadManufacturersFailure with service error message', (done) => {
      fileGenerationService.getManufacturers.mockReturnValue(
        throwError(() => ({ message: 'Service failed to load manufacturers' }))
      );

      actions$ = of(FileGenerationActions.loadManufacturers());

      effects.loadManufacturers$.subscribe((action) => {
        expect(action).toEqual(
          FileGenerationActions.loadManufacturersFailure({ error: 'Service failed to load manufacturers' })
        );
        done();
      });
    });

    it('should dispatch loadManufacturersFailure with fallback message when error message is missing', (done) => {
      fileGenerationService.getManufacturers.mockReturnValue(throwError(() => ({ status: 500 })));

      actions$ = of(FileGenerationActions.loadManufacturers());

      effects.loadManufacturers$.subscribe((action) => {
        expect(action).toEqual(
          FileGenerationActions.loadManufacturersFailure({ error: 'Failed to load manufacturers' })
        );
        done();
      });
    });
  });
});
