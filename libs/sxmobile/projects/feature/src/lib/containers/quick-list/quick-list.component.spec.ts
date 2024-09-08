import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuickListComponent } from './quick-list.component';
import { MockService } from 'ng-mocks';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { EMPTY, of } from 'rxjs';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxmobile/projects/model';
import { Router } from '@angular/router';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('QuickListComponent', () => {
  let component: QuickListComponent;
  let fixture: ComponentFixture<QuickListComponent>;

  const mockProjects: ProcurementProject[] = [
    {
      id: '1',
      projectName: 'Westminster Building',
      managerName: 'Tom Green',
      formattedAddress: '123 A St. Beverly Hills, CA 90210',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
  ];

  beforeEach(async () => {
    const formBuilder: FormBuilder = new FormBuilder();
    const projectsFacadeStub = MockService(SxmobileProjectsFacade, {
      selectedProject$: EMPTY,
      getQuickLists$: EMPTY
    });

    await TestBed.configureTestingModule({
      imports: [FormsModule, ReactiveFormsModule],
      declarations: [QuickListComponent, MepSpinnerDirectiveStub],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: FormBuilder, useFactory: () => formBuilder },
        {
          provide: SxmobileProjectsFacade,
          useFactory: () => projectsFacadeStub,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(QuickListComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(QuickListComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });

  describe('goToProject', () => {
    it('should navigate to the selected project', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate').mockImplementation(() => of(true).toPromise());

      const projectId = '123';
      component.selectedProject = { id: projectId } as any;

      component.goToProject();

      expect(routerSpy).toHaveBeenCalledWith([`/projects/${projectId}`]);
    });
  });

  describe('OnInit block', () => {
    const mockProjectId = '1';
    const mockProductItem = { id: 'p1', name: 'Product 1' };
    const mockQuickList = {
      [mockProjectId]: [mockProductItem],
    };

    it('should set selected project', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

      projectsFacade.selectedProject$ = of(mockProjects[0]);

      component.ngOnInit();

      projectsFacade.selectedProject$.subscribe((project) => {
        expect(component.showSpinner).toBe(true);
        expect(component.selectedProject).toEqual(project);
        expect(component.showSpinner).toBe(false);
      });
    });

    it('should handle case where quickList have an entries for the selected project', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

      projectsFacade.selectedProject$ = of(mockProjects[0]);
      projectsFacade.getQuickLists$ = of(mockQuickList);

      component.ngOnInit();

      projectsFacade.getQuickLists$.subscribe((quickList) => {
        expect(component.quickList).toEqual(quickList);
      });
    });

    it('should handle case where quickList does not have an entry for the selected project', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

      projectsFacade.selectedProject$ = of(mockProjects[0]);
      projectsFacade.getQuickLists$ = of({});

      component.ngOnInit();

      projectsFacade.getQuickLists$.subscribe((quickList) => {
        expect(component.quickList).toEqual(quickList);
      });
    });
  });

  describe('navigateBack', () => {
    it('should navigate back if account is undefined', () => {
      jest.spyOn(component, 'navigateBack');
      const locationBackSpy = jest.spyOn(component['location'], 'back');
      component.ngOnInit();

      component.navigateBack()

      expect(locationBackSpy).toHaveBeenCalled();
    });
  })
});
