import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { AddNewBomComponent } from './add-new-bom.component';
import { MockDirective, MockService } from 'ng-mocks';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { MepToastService } from "@hcworkspace/shared/user-interface/mep-toast";
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DevExtremeModule } from 'devextreme-angular';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { EMPTY, Subject, of } from 'rxjs';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';

describe('AddNewBomComponent', () => {
  let component: AddNewBomComponent;
  let fixture: ComponentFixture<AddNewBomComponent>;

  beforeEach(waitForAsync(() => {
    const projectsFacadeStub = MockService(SxuiProjectsFacade, {
      addNewBom: () => {},
      addNewBomLines: () => {},
      deleteBom: () => {},
      isAddNewBomFailure$: EMPTY,
      isAddNewBomSuccess$: EMPTY,
      selectedBomLines$: EMPTY,
      isAddNewBomLinesFailure$: EMPTY,
      isAddNewBomLinesSuccess$: EMPTY,
      allUserProjects$: EMPTY,
    });

    const orderFacadeStub = MockService(OrdersFacade, {
      addNewBreadcrumb: () => {}
    });

    const toastServiceStub = MockService(MepToastService, {
      success: () => {},
      error: () => {},
    });

    TestBed.configureTestingModule({
      imports: [
        DevExtremeModule,
        FormsModule,
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [MockDirective(SpinnerDirective)],
      providers: [
        { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: OrdersFacade, useFactory: () => orderFacadeStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AddNewBomComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('AddBomForm', () => {
    it('should create the addBomForm with bomName, bomDescription and assignToProject', () => {
      const fixture = TestBed.createComponent(AddNewBomComponent);
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      const component = fixture.componentInstance;

      projectsFacade.allUserProjects$ = of([{ id: 'projectId', name: 'projectName' }] as ProjectResponse[]);
      fixture.detectChanges();

      expect(component.bomNameControl).toBeTruthy();
      expect(component.bomDescriptionControl).toBeTruthy();
      expect(component.assignToProjectControl).toBeTruthy();
    });

    [
      {
        bomName: '',
        assignToProject: [{ id: '1', name: 'name' }],
        bomDescription: 'description',
      },
      {
        bomName: null,
        assignToProject: [{ id: '1', name: 'name' }],
        bomDescription: 'description',
      },
      {
        bomName: undefined,
        assignToProject: [{ id: '1', name: 'name' }],
        bomDescription: 'description',
      },
      {
        bomName: 'bom-name',
        assignToProject: [],
        bomDescription: 'description',
      },
    ].forEach((data) => {
      it('the addBomForm should be invalid', () => {
        const fixture = TestBed.createComponent(AddNewBomComponent);
        const projectsFacade = TestBed.inject(SxuiProjectsFacade);
        const component = fixture.componentInstance;

        projectsFacade.allUserProjects$ = of([{ id: 'projectId', name: 'projectName' }] as ProjectResponse[]);
        fixture.detectChanges();

        component.bomNameControl.setValue(data.bomName);
        component.bomDescriptionControl.setValue(data.bomDescription);
        component.assignToProjectControl.setValue(data.assignToProject);

        expect(component.addBomForm.valid).toEqual(false);
      });
    });

    it('the addBomForm should be valid', () => {
      const fixture = TestBed.createComponent(AddNewBomComponent);
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      const component = fixture.componentInstance;

      const projects = [{ id: 'projectId', name: 'projectName' }] as ProjectResponse[];
      projectsFacade.allUserProjects$ = of(projects);
      fixture.detectChanges();

      component.bomNameControl.setValue('bomName');
      component.bomDescriptionControl.setValue('bomDescription');
      component.assignToProjectControl.setValue(projects);

      expect(component.addBomForm.valid).toEqual(true);
    });

    it('should populate projects with projects from state', () => {
      const fixture = TestBed.createComponent(AddNewBomComponent);
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      const component = fixture.componentInstance;

      const projects = [
        { id: '1', name: 'project1' },
        { id: '2', name: 'project2' },
      ] as ProjectResponse[];
      projectsFacade.allUserProjects$ = of(projects);
      fixture.detectChanges();

      expect(component.projects).toEqual(projects);
    });
  });

  describe('onCancelClick', () => {
    it('should emit the cancelEvent when the cancel click was pressed', () => {
      const fixture = TestBed.createComponent(AddNewBomComponent);
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      const component = fixture.componentInstance;

      const cancelSpy = spyOn(component.cancelEvent, 'emit');
      projectsFacade.allUserProjects$ = of([{ id: 'projectId', name: 'projectName' }] as ProjectResponse[]);

      fixture.detectChanges();
      component.onCancelClick();

      expect(cancelSpy).toHaveBeenCalled();
    });
  });

  describe('onCreateClick', () => {
    let translocoService: TranslocoService;
    let projectsFacade: SxuiProjectsFacade;
    let orderFacade: OrdersFacade;
    let toastService: MepToastService;
    let isAddNewBomFailure: Subject<any>;
    let isAddNewBomSuccess: Subject<any>;
    let isAddNewBomLinesFailure: Subject<any>;
    let isAddNewBomLinesSuccess: Subject<any>;

    beforeEach(() => {
      const projects = [{ id: 'projectId', name: 'projectName' }] as ProjectResponse[];

      isAddNewBomFailure = new Subject();
      isAddNewBomSuccess = new Subject();
      isAddNewBomLinesFailure = new Subject();
      isAddNewBomLinesSuccess = new Subject();

      translocoService = TestBed.inject(TranslocoService);
      projectsFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectsFacade, 'addNewBom');
      spyOn(projectsFacade, 'addNewBomLines');
      spyOn(projectsFacade, 'deleteBom');

      orderFacade = TestBed.inject(OrdersFacade);
      spyOn(orderFacade, "addNewBreadcrumb");

      projectsFacade.isAddNewBomFailure$ = isAddNewBomFailure.asObservable();
      projectsFacade.isAddNewBomSuccess$ = isAddNewBomSuccess.asObservable();
      projectsFacade.isAddNewBomLinesFailure$ = isAddNewBomLinesFailure.asObservable();
      projectsFacade.isAddNewBomLinesSuccess$ = isAddNewBomLinesSuccess.asObservable();

      projectsFacade.selectedBomLines$ = of([
        {
          description: 'description',
          catalog: 'catalog',
          manufacturerName: 'manufacturerName',
          priceQuantity: 100,
          productType: 'productType',
          size: 'size',
        },
      ] as any[]);
      projectsFacade.allUserProjects$ = of(projects);

      toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'error');
      spyOn(toastService, 'success');

      fixture = TestBed.createComponent(AddNewBomComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.bomNameControl.setValue('bom-name');
      component.bomDescriptionControl.setValue('bom-description');
      component.assignToProjectControl.setValue(projects[0]);

      spyOn(component.cancelEvent, 'emit');
      spyOn(component.createEvent, 'emit');
    });

    it('should display an error toast message when the bom was not created', () => {
      spyOn(translocoService, 'translateObject' as any)
        .withArgs('procurementProjects.createBomFailure', { bomName: component.bomNameControl.value } as any)
        .and.returnValue('The bom-name was not created');

      fixture.detectChanges();
      component.onCreateClick();

      isAddNewBomFailure.next(true);

      expect(component.showSpinner).toEqual(false);
      expect(projectsFacade.addNewBom).toHaveBeenCalled();
      expect(component.cancelEvent.emit).not.toHaveBeenCalled();
      expect(component.createEvent.emit).not.toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledWith('The bom-name was not created', null, 4000);
    });

    it('should display an error toast message when the bom was created but the bomLines were not created', () => {
      spyOn(translocoService, 'translateObject' as any)
        .withArgs('procurementProjects.createBomFailure', { bomName: component.bomNameControl.value } as any)
        .and.returnValue('The bom-name was not created');

      fixture.detectChanges();
      component.onCreateClick();

      isAddNewBomSuccess.next({ success: true, bomId: '1' });
      isAddNewBomLinesFailure.next(true);

      expect(component.showSpinner).toEqual(false);
      expect(projectsFacade.addNewBom).toHaveBeenCalled();
      expect(projectsFacade.addNewBomLines).toHaveBeenCalled();
      expect(projectsFacade.deleteBom).toHaveBeenCalled();
      expect(component.cancelEvent.emit).not.toHaveBeenCalled();
      expect(component.createEvent.emit).not.toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledWith('The bom-name was not created', null, 4000);
    });

    it('should display a success toast message when the bom and bomLines were created', () => {
      spyOn(translocoService, 'translateObject' as any)
       .withArgs('procurementProjects.createBomSuccess', { bomName: component.bomNameControl.value } as any)
       .and.returnValue('The bom-name was created');

      fixture.detectChanges();
      component.onCreateClick();

      isAddNewBomSuccess.next(true);
      isAddNewBomLinesSuccess.next(true);

      expect(component.showSpinner).toEqual(false);
      expect(projectsFacade.addNewBom).toHaveBeenCalled();
      expect(projectsFacade.addNewBomLines).toHaveBeenCalled();
      expect(component.cancelEvent.emit).not.toHaveBeenCalled();
      expect(component.createEvent.emit).toHaveBeenCalled();
      expect(toastService.success).toHaveBeenCalledWith('The bom-name was created', null, 4000);
    });

    it('should add the new bom to breadcrumb when it was succsfully created', () => {
      fixture.detectChanges();
      component.onCreateClick();

      isAddNewBomSuccess.next(true);
      isAddNewBomLinesSuccess.next(true);

      expect(orderFacade.addNewBreadcrumb).toHaveBeenCalledWith({ id: 'newBom', name: 'bom-name', path: 'bom/undefined' });
    });
  });
});
