import { TestBed } from '@angular/core/testing';
import { NavigationFacade } from '../+state/navigation.facade';
import { NavigationApiService } from './navigation-api.service';
import { of } from 'rxjs';

describe('NavigationApiService', () => {
  let navigationFacade: NavigationFacade;

  beforeEach(() => {
    navigationFacade = {
      isSidebarExpanded$: of(false),
    } as unknown as NavigationFacade;

    TestBed.configureTestingModule({
      providers: [
        NavigationApiService,
        {
          provide: NavigationFacade,
          useValue: navigationFacade,
        },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(NavigationApiService);
    expect(service).toBeTruthy();
  });

  it('should return 229px when sidebar is expanded', () => {
    navigationFacade.isSidebarExpanded$ = of(true);

    const service = TestBed.inject(NavigationApiService);

    expect(service.sidebarWidth()).toBe('229px');
  });

  it('should return 56px when sidebar is collapsed', () => {
    navigationFacade.isSidebarExpanded$ = of(false);

    const service = TestBed.inject(NavigationApiService);

    expect(service.sidebarWidth()).toBe('56px');
  });
});
