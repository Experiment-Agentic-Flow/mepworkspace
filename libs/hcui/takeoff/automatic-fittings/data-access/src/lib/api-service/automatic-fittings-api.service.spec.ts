import { TestBed } from '@angular/core/testing';
import { AutomaticFittingsApiService } from './automatic-fittings-api.service';
import { AutomaticFittingsFacade } from '../+state/automatic-fittings.facade';
import { of, Subject } from 'rxjs';
import {
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AutomaticFittingsSolverService } from '../services/automatic-fittings-solver.service';

describe('AutomaticFittingsApiService', () => {
  let service: AutomaticFittingsApiService;
  let facade: jest.Mocked<AutomaticFittingsFacade>;
  let solver: jest.Mocked<AutomaticFittingsSolverService>;

  beforeEach(() => {
    facade = {
      isFittingGenerationEnabled$: of(true),
      connectorToSolve$: of({}),
      lineSegments$: of([{ id: '1' }]),
      fittingsSolutions$: of([{ id: '2' }]),
      addConnector: jest.fn(),
      removeLastConnector: jest.fn(),
      clearSolutionsFromState: jest.fn(),
    } as any;
    solver = {
      getBendAngle: jest.fn().mockReturnValue(42),
    } as any;

    TestBed.configureTestingModule({
      providers: [
        AutomaticFittingsApiService,
        { provide: AutomaticFittingsFacade, useValue: facade },
        { provide: AutomaticFittingsSolverService, useValue: solver },
      ],
    });

    service = TestBed.inject(AutomaticFittingsApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should expose isFittingGenerationEnabled$ from the facade', (done) => {
    service.isFittingGenerationEnabled$.subscribe((value) => {
      expect(value).toBe(true);
      done();
    });
  });

  it('should expose connectorToSolve$ from the facade', (done) => {
    service.connectorToSolve$.subscribe((value) => {
      expect(value).toEqual({});
      done();
    });
  });

  it('should expose lineSegments$ from the facade', (done) => {
    service.lineSegments$.subscribe((value) => {
      expect(value).toEqual([{ id: '1' }]);
      done();
    });
  });

  it('should expose fittingsSolutions$ from the facade', (done) => {
    service.fittingsSolutions$.subscribe((value) => {
      expect(value).toEqual([{ id: '2' }]);
      done();
    });
  });

  it('should call addConnector on the facade', () => {
    const connector = { id: 'c' } as LengthTakeoffCircleAnnotation;
    const line = { id: 'l' } as LengthTakeoffLineAnnotation;
    const group = { id: 'g', description: 'desc' };
    service.addConnector(connector, line, group);
    expect(facade.addConnector).toHaveBeenCalledWith(connector, line, group);
  });

  it('should call removeLastConnector on the facade with hasBend parameter', () => {
    service.removeLastConnector(true);
    expect(facade.removeLastConnector).toHaveBeenCalledWith(true);
  });

  it('should call removeLastConnector on the facade with hasBend=false', () => {
    service.removeLastConnector(false);
    expect(facade.removeLastConnector).toHaveBeenCalledWith(false);
  });

  it('should call clearSolutionsFromState on the facade', () => {
    service.clearSolutionsFromState();
    expect(facade.clearSolutionsFromState).toHaveBeenCalled();
  });

  it('should use injected AutomaticFittingsFacade and AutomaticFittingsSolverService', () => {
    expect((service as any).facade).toBe(facade);
    expect((service as any).automaticFittingsSolverService).toBe(solver);
  });

  it('should call getBendAngle on AutomaticFittingsSolverService', () => {
    const line1 = { id: 'l1' } as LengthTakeoffLineAnnotation;
    const line2 = { id: 'l2' } as LengthTakeoffLineAnnotation;
    const result = service.getBendAngle(line1, line2);
    expect(solver.getBendAngle).toHaveBeenCalledWith(line1, line2);
    expect(result).toBe(42);
  });
});
