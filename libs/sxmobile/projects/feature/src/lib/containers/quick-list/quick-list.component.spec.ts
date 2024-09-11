import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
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

    describe('quick list actions', () => {
      let projectsFacade: SxmobileProjectsFacade;
      let mockQuickList;

      beforeEach(() => {
        projectsFacade = TestBed.inject(SxmobileProjectsFacade);
        mockQuickList = {
          [mockProjectId]: [{ id: 'p1', name: 'Product 1', comment: 'Project 1 comment', date: '2024-09-08' }],
        };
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

      it('should handle case where quickList has an entry for the selected project', () => {
        projectsFacade.selectedProject$ = of(mockProjects[0]);
        projectsFacade.getQuickLists$ = of(mockQuickList);

        component.ngOnInit();

        projectsFacade.getQuickLists$.subscribe((quickList) => {
          expect(component.quickList).toEqual(mockQuickList['1'].items);
          expect(component.form.get('comment').value).toBe(mockQuickList['1'].comment);
          expect(component.form.get('needByDate').value).toEqual(
            new Date(mockQuickList['1'].date).setHours(0, 0, 0, 0)
          );
        });
      });

      it('should handle case where quickList does not have an entry for the selected project', () => {
        projectsFacade.selectedProject$ = of(mockProjects[0]);
        projectsFacade.getQuickLists$ = of({});

        component.ngOnInit();

        projectsFacade.getQuickLists$.subscribe(() => {
          expect(component.quickList).toEqual([]);
          expect(component.form.get('comment').value).toBeNull();
          expect(component.form.get('needByDate').value).toBeNull();
        });
      });

      it('should handle case where quickList has an entry for the selected project with a date mismatch', () => {
        const selectedProject = mockProjects[0];
        const quickListWithDateMismatch = {
          [selectedProject.id]: {
            items: [mockProductItem],
            comment: 'Project 1 comment',
            date: '2024-09-10'
          }
        };

        component.form.get('needByDate')?.setValue(new Date('2024-09-09').setHours(0, 0, 0, 0));

        projectsFacade.selectedProject$ = of(selectedProject);
        projectsFacade.getQuickLists$ = of(quickListWithDateMismatch);

        component.ngOnInit();

        projectsFacade.getQuickLists$.subscribe(() => {
          expect(component.quickList).toEqual(quickListWithDateMismatch[selectedProject.id].items);

          expect(component.form.get('comment').value).toBe(quickListWithDateMismatch[selectedProject.id].comment);

          expect(component.form.get('needByDate').value).toEqual(new Date(quickListWithDateMismatch[selectedProject.id].date).setHours(0, 0, 0, 0));
        });
      });
    });
  });

  describe('initForm', () => {
    let component: QuickListComponent;

    let projectsFacade: SxmobileProjectsFacade;

    beforeEach(() => {
      projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      component = TestBed.createComponent(QuickListComponent).componentInstance;
      component.today = new Date().setHours(0, 0, 0, 0);
      component.selectedProject = mockProjects[0];
      component.initForm();
    });

    it('should initialize the form with default values', () => {
      expect(component.form.get('comment').value).toBeNull();
      expect(component.form.get('deliverTo').value).toBe('');
      expect(component.form.get('needByDate').value).toBe(component.today);
    });

    it('should call updateQuickListComment when comment value changes', fakeAsync(() => {
      const spy = jest.spyOn(projectsFacade, 'updateQuickListComment');

      component.form.get('comment').setValue('New Comment');
      tick(300);

      expect(spy).toHaveBeenCalledWith('1', 'New Comment');
    }));

    it('should call updateQuickListDate when needByDate value changes', fakeAsync(() => {
      const spy = jest.spyOn(projectsFacade, 'updateQuickListDate');

      component.form.get('needByDate').setValue(new Date('2024-09-10').setHours(0, 0, 0, 0));
      tick(300);

      expect(spy).toHaveBeenCalledWith('1', new Date('2024-09-10').setHours(0, 0, 0, 0));
    }));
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
