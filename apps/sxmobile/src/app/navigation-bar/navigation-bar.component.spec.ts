import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/shared/data-access';
import { of } from 'rxjs';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';
import { NavigationBarComponent } from './navigation-bar.component';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { MockService } from 'ng-mocks';

describe('NavigationBarComponent', () => {
  let component: NavigationBarComponent;
  let fixture: ComponentFixture<NavigationBarComponent>;
  let projectsFacade: SxmobileProjectsFacade;
  let quickListFacade: SxmobileQuickListFacade;
  let router: jest.Mocked<Router>;

  const mockQuickList = {
    ['1']: { items: [{ id: 'p1', name: 'Product 1', comment: 'Project 1 comment', date: '2024-09-08' }] },
  };

  beforeEach(async () => {
    projectsFacade = MockService(SxmobileProjectsFacade, {
      selectedProject$: of(),
    } as unknown as jest.Mocked<SxmobileProjectsFacade>);

    quickListFacade = MockService(SxmobileQuickListFacade, {
      setActiveQuickList: jest.fn(),
      getQuickLists$: of(),
    } as unknown as jest.Mocked<SxmobileQuickListFacade>);

    router = {
      url: '',
      navigate: jest.fn(),
      events: of(new NavigationEnd(0, 'url', '/url')).pipe(filter((event) => event instanceof NavigationEnd)),
    } as any;

    await TestBed.configureTestingModule({
      declarations: [NavigationBarComponent],
      providers: [
        { provide: SxmobileProjectsFacade, useValue: projectsFacade },
        { provide: SxmobileQuickListFacade, useValue: quickListFacade },
        { provide: Router, useValue: router },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(NavigationBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate to project details on projectIconClick', () => {
    component.selectedProjectId = '123';
    component.projectIconClick();
    expect(router.navigate).toHaveBeenCalledWith(['/projects/123']);
  });

  it('should set active quick list and navigate on quickListIconClick', () => {
    component.selectedProjectId = '123';
    component.quickListIconClick();
    expect(quickListFacade.setActiveQuickList).toHaveBeenCalledWith('123');
    expect(router.navigate).toHaveBeenCalledWith(['/quick-list/123']);
  });

  it('should navigate to requisitions on requisitionsIconClick', () => {
    component.requisitionsIconClick();
    expect(router.navigate).toHaveBeenCalledWith(['/requisitions']);
  });

  describe('Project quick list item count', () => {
    it('should successfully set item count value', () => {
      projectsFacade.selectedProject$ = of({ id: '1' } as ProcurementProject);
      quickListFacade.getQuickLists$ = of(mockQuickList);
      component.ngOnInit();
      expect(component.itemCount).toBe(1);
    });

    it('should get item count value as 0', () => {
      projectsFacade.selectedProject$ = of({ id: '1' } as ProcurementProject);
      quickListFacade.getQuickLists$ = of({
        ['1']: [],
      });
      component.ngOnInit();
      expect(component.itemCount).toBe(0);
    });
  });
});
