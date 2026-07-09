import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AddDrawingsMode, DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TextSearchApiService } from '@hcworkspace/shared/estimating/text-search/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TranslocoPipe, TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { AddDrawingsWithoutConnectComponent } from '../../../add-drawings-without-connect/add-drawings-without-connect.component';
import { AddDrawingsComponent } from '../../../add-drawings/add-drawings.component';
import { DrawingsConvertedProgressComponent } from '../../../drawings-converted-progress/drawings-converted-progress.component';
import { RequestConnectAccessComponent } from '../../../request-connect-access/request-connect-access.component';
import { DrawingsPageToolbarAddComponent } from './drawings-page-toolbar.add.component';

describe('DrawingsPageToolbarAddComponent', () => {
  let component: DrawingsPageToolbarAddComponent;
  let fixture: ComponentFixture<DrawingsPageToolbarAddComponent>;
  let drawingsFacade: DrawingsFacade;
  let textSearchApiService: TextSearchApiService;
  let addDrawingsMode: WritableSignal<AddDrawingsMode>;

  beforeEach(async () => {
    jest.resetAllMocks();
    addDrawingsMode = signal(AddDrawingsMode.AddDrawings);
    drawingsFacade = MockService(DrawingsFacade, {
      addDrawingsMode,
      uploadDrawings: jest.fn(),
    });

    textSearchApiService = MockService(TextSearchApiService, {
      isTextSearchEnabled: signal(true),
    });

    await TestBed.configureTestingModule({
      imports: [
        DrawingsPageToolbarAddComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: TextSearchApiService, useValue: textSearchApiService },
        { provide: EstimatesApi, useValue: MockService(EstimatesApi, { selectedEstimateId: signal('estimate-1') }) },
      ],
    })
      .overrideComponent(DrawingsPageToolbarAddComponent, {
        set: {
          imports: [
            MockComponent(AddDrawingsComponent),
            MockComponent(AddDrawingsWithoutConnectComponent),
            MockComponent(DrawingsConvertedProgressComponent),
            MockModule(DxPopupModule),
            MockComponent(RequestConnectAccessComponent),
            TranslocoPipe,
          ],
        },
      })
      .compileComponents();

    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingsPageToolbarAddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should render the upload input when the mode is upload drawings', () => {
    addDrawingsMode.set(AddDrawingsMode.UploadDrawings);

    createComponent();

    expect(fixture.debugElement.query(By.css('[data-test-id="upload-drawing-input"]'))).toBeTruthy();
  });

  it('should render the upload input when the mode is not upload drawings (for e2e tests)', () => {
    addDrawingsMode.set(AddDrawingsMode.AddDrawings);

    createComponent();

    expect(fixture.debugElement.query(By.css('[data-test-id="upload-drawing-input"]'))).toBeTruthy();
  });

  it('should upload the selected files when files are chosen', () => {
    addDrawingsMode.set(AddDrawingsMode.UploadDrawings);
    const subject = createComponent();
    const file = new File(['content'], 'plan.pdf');

    subject.uploadDrawings([file] as unknown as FileList);

    expect(drawingsFacade.uploadDrawings).toHaveBeenCalledWith(
      [{ blob: file, fileName: 'plan.pdf', connectFileId: null }],
      {
        estimateId: 'estimate-1',
        autoRenameDrawings: false,
        storeFileTextData: true,
      }
    );
  });

  it('should open the add drawings popup when the add button is clicked', () => {
    createComponent();

    fixture.debugElement.query(By.css('button')).nativeElement.click();
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('mep-add-drawings'))).toBeTruthy();
  });

  it('should show the add drawings without connect popup when that mode is active', () => {
    addDrawingsMode.set(AddDrawingsMode.AddDrawingsWithoutConnect);
    const subject = createComponent();

    subject.isAddDrawingsOpen.set(true);
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('mep-add-drawings-without-connect'))).toBeTruthy();
  });

  it('should show the request connect access popup when that mode is active', () => {
    addDrawingsMode.set(AddDrawingsMode.RequestProjectAccess);
    const subject = createComponent();

    subject.isAddDrawingsOpen.set(true);
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('mep-request-connect-access'))).toBeTruthy();
  });
});
