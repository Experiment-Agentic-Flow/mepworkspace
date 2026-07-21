import { MockService } from 'ng-mocks';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';

import { ManageProcurementProjectComponent } from './manage-procurement-project.component';
import { ManageProcurementProjectService } from '../../services/manage-procurement-project.service';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ErpProjectResponse, Paginated } from '@hcworkspace/sxui/procurement-projects/model';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { EMPTY, of } from 'rxjs';
import { Directive, EventEmitter, Input, provideZoneChangeDetection } from '@angular/core';
import { DxSelectBoxComponent } from 'devextreme-angular';
import { DxoDropDownOptionsComponent } from 'devextreme-angular/ui/nested';
import { StateService } from '../../application-services/state.service';

describe('ManageProcurementProjectComponent', () => {
  let mockErpProjectResponse: Paginated<ErpProjectResponse>;

  @Directive({
    selector: '[dxTemplate]',
    standalone: false,
  })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(async () => {
    mockErpProjectResponse = {
      itemCount: 2,
      items: [
        {
          id: 'erpProjectId-1',
          name: 'erpProjectName-1',
          erpJobCode: 'erpProjectCode-1',
        },
        {
          id: 'erpProjectId-2',
          name: 'erpProjectName-2',
          erpJobCode: 'erpProjectCode-2',
        },
      ] as ErpProjectResponse[],
      pageNumber: 1,
      pageSize: 1,
      totalItems: 2,
      totalPages: 2,
    } as Paginated<ErpProjectResponse>;

    const formBuilder: FormBuilder = new FormBuilder();
    const projectsFacadeStub = MockService(SxuiProjectsFacade, {
      erpProjects$: EMPTY,
    });

    const stateServiceStub = MockService(StateService, {
      isSendToERPEnabled$: EMPTY,
    });

    await TestBed.configureTestingModule({
      declarations: [
        DxTemplateStubDirective,
        ManageProcurementProjectComponent,
        DxSelectBoxComponent,
        DxoDropDownOptionsComponent,
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        ReactiveFormsModule,
        FormsModule,
      ],
      providers: [
        {
          provide: ManageProcurementProjectService,
          useFactory: () =>
            MockService(ManageProcurementProjectService, {
              getProjectForm() {
                return formBuilder.group({
                  estimator: [],
                  projectManager: [],
                  internalProjectId: [],
                  accountProjectId: [],
                  erpJobCode: [],
                });
              },
            }),
        },
        { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ManageProcurementProjectComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should get the project form WITH erpJob code when isSendToERPEnabled$ is true', () => {
    const mangeProcurementProjectService = TestBed.inject(ManageProcurementProjectService);
    const getProjectFormSpy = spyOn(mangeProcurementProjectService, 'getProjectForm').and.callThrough();
    const stateService = TestBed.inject(StateService);
    stateService.isSendToERPEnabled$ = of(true);
    const fixture = TestBed.createComponent(ManageProcurementProjectComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.projectForm.controls.estimator).toBeDefined();
    expect(component.projectForm.controls.projectManager).toBeDefined();
    expect(component.projectForm.controls.internalProjectId).toBeDefined();
    expect(component.projectForm.controls.accountProjectId).toBeDefined();
    expect(component.projectForm.controls.erpJobCode).toBeDefined();
    expect(getProjectFormSpy).toHaveBeenCalled();
  });

  it('should get the project form WITHOUT erpJob code when isSendToERPEnabled$ is false', () => {
    const mangeProcurementProjectService = TestBed.inject(ManageProcurementProjectService);
    const getProjectFormSpy = spyOn(mangeProcurementProjectService, 'getProjectForm').and.callThrough();
    const stateService = TestBed.inject(StateService);
    stateService.isSendToERPEnabled$ = of(false);
    const fixture = TestBed.createComponent(ManageProcurementProjectComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.projectForm.controls.estimator).toBeDefined();
    expect(component.projectForm.controls.projectManager).toBeDefined();
    expect(component.projectForm.controls.internalProjectId).toBeDefined();
    expect(component.projectForm.controls.accountProjectId).toBeDefined();
    expect(getProjectFormSpy).toHaveBeenCalled();
  });

  it('should get erpProjects from server', fakeAsync(() => {
    const emitter = new EventEmitter<boolean>();
    const projectsFacade = TestBed.inject(SxuiProjectsFacade);

    projectsFacade.erpProjects$ = of(mockErpProjectResponse);

    const fixture = TestBed.createComponent(ManageProcurementProjectComponent);
    const component = fixture.componentInstance;

    component.loadErpProjectsEvent = emitter;
    component.isSendToERPEnabled$ = of(true);
    fixture.detectChanges();
    emitter.emit(true);

    tick(100);

    expect(component.erpProjects).toEqual(mockErpProjectResponse.items);
  }));

  it('should not get erpProjects from server when isSendToERPEnabled$ is false', fakeAsync(() => {
    const emitter = new EventEmitter<boolean>();
    const projectsFacade = TestBed.inject(SxuiProjectsFacade);

    const fixture = TestBed.createComponent(ManageProcurementProjectComponent);
    const component = fixture.componentInstance;

    component.loadErpProjectsEvent = emitter;
    component.isSendToERPEnabled$ = of(false);
    fixture.detectChanges();
    emitter.emit(true);

    tick(100);

    expect(component.erpProjects).toEqual([]);
  }));

  describe('AddCustomItem', () => {
    it('should set value set by user', () => {
      const data = { text: 'new value', customItem: { erpJobCode: '' } };

      const fixture = TestBed.createComponent(ManageProcurementProjectComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.addCustomItem(data);

      expect(data.customItem.erpJobCode).toEqual(data.text);
    });

    [{ text: null }, { text: undefined }].forEach((testCase) => {
      it('should not set any value when user didn t eneter a value', () => {
        const data = { text: testCase.text, customItem: '' };

        const fixture = TestBed.createComponent(ManageProcurementProjectComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.addCustomItem(data);

        expect(data.customItem).toEqual(null);
      });
    });
  });
});
