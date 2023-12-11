import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AddDrawingsWithoutConnectComponent } from './add-drawings-without-connect.component';

describe('AddDrawingsWithoutConnectComponent', () => {
  let component: AddDrawingsWithoutConnectComponent;
  let fixture: ComponentFixture<AddDrawingsWithoutConnectComponent>;
  let drawingsFacade: DrawingsFacade;
  let stateService: StateService;
  const project_root_Id = 'project_root_Id';

  beforeEach(async () => {
    drawingsFacade = MockService(DrawingsFacade);
    spyOnAllFunctions(drawingsFacade);

    stateService = MockService(StateService, {
      selectedEstimate$: of({ id: 'selected_estimate_Id', name: 'selected_estimate' } as Estimate),
      selectedProject$: of({
        id: 'selected_project_Id',
        name: 'selected_project_name',
        rootId: project_root_Id,
      } as ProjectResponse),
      filesAndFolders$: EMPTY,
      getFilesAndFolders: () => {},
    });

    spyOnAllFunctions(stateService);

    const translocoServiceStub: TranslocoService = <any>{
      translate(value: any) {
        return value;
      },
      getActiveLang() {
        return '';
      },
      config: {
        availableLangs: ['ro-ro'],
        defaultLang: 'ro-ro',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    await TestBed.configureTestingModule({
      declarations: [AddDrawingsWithoutConnectComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: StateService, useValue: stateService },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ],
    }).compileComponents();

    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(AddDrawingsWithoutConnectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should emit close event when cancelAddDrawingsModal is called', () => {
    createComponent();

    const emitSpy = spyOn(component.close, 'emit');

    component.cancelAddDrawingsModal();

    expect(emitSpy).toHaveBeenCalled();
  });

  it('should emit isCreateNewProjectPopupVisible event when createNew is called', () => {
    createComponent();

    const emitSpy = spyOn(component.isCreateNewProjectPopupVisible, 'emit');

    component.createNewProject();

    expect(emitSpy).toHaveBeenCalledWith(true);
  });

  it('should emit isSelectExistingProjectPopupVisible event when selectExisting is called', () => {
    createComponent();

    const emitSpy = spyOn(component.isSelectExistingProjectPopupVisible, 'emit');

    component.selectExistingProject();

    expect(emitSpy).toHaveBeenCalledWith(true);
  });

  describe('uploadDrawings to Conversion', () => {
    it('should call uploadDrawings method of drawingsFacade when onFileUploaded is called', () => {
      createComponent();

      const file = new File([''], 'filename');

      component.onFileUploaded(file);

      expect(drawingsFacade.uploadDrawings).toHaveBeenCalled();
    });

    it('should handle error when uploading file', async () => {
      createComponent();

      const file = new File([''], 'filename');

      (drawingsFacade.uploadDrawings as jasmine.Spy).and.returnValue(Promise.reject('Error'));

      await component.onFileUploaded(file);

      expect(drawingsFacade.uploadDrawings).toHaveBeenCalled();
      expect(component.filesToUpload[0].uploadInProgress).toBe(false);
      expect(component.filesToUpload[0].uploadSuccessIcon).toBe(false);
    });
  });
});
