import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AddDrawingsWithoutConnectComponent } from './add-drawings-without-connect.component';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

describe('AddDrawingsWithoutConnectComponent', () => {
  let component: AddDrawingsWithoutConnectComponent;
  let fixture: ComponentFixture<AddDrawingsWithoutConnectComponent>;
  let drawingsFacade: DrawingsFacade;
  let estimatesApi: EstimatesApi;
  const project_root_Id = 'project_root_Id';

  beforeEach(async () => {
    drawingsFacade = MockService(DrawingsFacade);
    spyOnAllFunctions(drawingsFacade);

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimate$: of({ id: 'selected_estimate_Id', name: 'selected_estimate' } as Estimate),    
    });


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
          },
        }),
      ],
      providers: [
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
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

  describe('uploadDrawings to Conversion', () => {
    it('should call uploadDrawings method of drawingsFacade when onFileUploaded is called', async () => {
      createComponent();

      const file = new File([''], 'filename');

      await component.onFileUploaded(file);

      expect(drawingsFacade.uploadDrawings).toHaveBeenCalled();
    });

    it('should handle error when uploading file', async () => {
      createComponent();

      const file = new File([''], 'filename');

      (drawingsFacade.uploadDrawings as jest.Mock).mockRejectedValue('Error');

      await component.onFileUploaded(file);

      expect(drawingsFacade.uploadDrawings).toHaveBeenCalled();
      expect(component.filesToUpload[0].uploadInProgress).toBe(false);
      expect(component.filesToUpload[0].uploadSuccessIcon).toBe(false);
    });
  });
});
