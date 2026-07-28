import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { TranslocoPipe, TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { ConnectDrawingsDropdownFoldersComponent } from '../../connect-drawings-folder-dropdown/connect-drawings-folders-dropdown.component';
import { DrawingFilterTextComponent } from '../../drawing-filter-text/drawing-filter-text.component';
import { DrawingsPageToolbarAddComponent } from './add/drawings-page-toolbar.add.component';
import { DrawingsPageToolbarAiComponent } from './ai/drawings-page-toolbar.ai.component';
import { DrawingsPageToolbarConnectComponent } from './connect/drawings-page-toolbar.connect.component';
import { DrawingsPageToolbarDeleteComponent } from './delete/drawings-page-toolbar.delete.component';
import { DrawingsPageToolbarDownloadComponent } from './download/drawings-page-toolbar.download.component';
import { DrawingsPageToolbarExportComponent } from './export/drawings-page-toolbar.export.component';
import { DrawingsPageToolbarComponent } from './drawings-page-toolbar.component';
import { DrawingsPageToolbarSelectionComponent } from './selection/drawings-page-toolbar.selection.component';
import { DrawingsPageToolbarSetScaleComponent } from './set-scale/drawings-page-toolbar.set-scale.component';
import { DrawingsPageToolbarSortComponent } from './sort/drawings-page-toolbar.sort.component';
import { DrawingsPageToolbarVersionComponent } from './version/drawings-page-toolbar.version.component';

describe('DrawingsPageToolbarComponent', () => {
  let component: DrawingsPageToolbarComponent;
  let fixture: ComponentFixture<DrawingsPageToolbarComponent>;
  let noDrawings: WritableSignal<boolean>;
  let allActiveDrawings: WritableSignal<Drawing[]>;
  let filteredActiveDrawings: WritableSignal<Drawing[]>;
  let selectedEstimate: WritableSignal<Estimate>;
  let aiTakeoffReceptacles: WritableSignal<boolean>;
  let aiTakeoffSchedules: WritableSignal<boolean>;

  beforeEach(async () => {
    jest.resetAllMocks();
    noDrawings = signal(false);
    allActiveDrawings = signal([{ id: 'd1' }, { id: 'd2' }, { id: null }] as Drawing[]);
    filteredActiveDrawings = signal([{ id: 'd1' }, { id: null }] as Drawing[]);
    selectedEstimate = signal({ projectId: 'project-1' } as Estimate);
    aiTakeoffReceptacles = signal(false);
    aiTakeoffSchedules = signal(false);

    await TestBed.configureTestingModule({
      imports: [
        DrawingsPageToolbarComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        {
          provide: DrawingsFacade,
          useValue: MockService(DrawingsFacade, { noDrawings, allActiveDrawings, filteredActiveDrawings }),
        },
        { provide: EstimatesApi, useValue: MockService(EstimatesApi, { selectedEstimate }) },
        {
          provide: SharedGraphicalTakeoffFeatures,
          useValue: MockService(SharedGraphicalTakeoffFeatures, { aiTakeoffReceptacles, aiTakeoffSchedules }),
        },
      ],
    })
      .overrideComponent(DrawingsPageToolbarComponent, {
        set: {
          imports: [
            MockComponent(ConnectDrawingsDropdownFoldersComponent),
            MockComponent(DrawingsPageToolbarConnectComponent),
            MockComponent(DrawingFilterTextComponent),
            MockComponent(DrawingsPageToolbarAddComponent),
            MockComponent(DrawingsPageToolbarAiComponent),
            MockComponent(DrawingsPageToolbarDeleteComponent),
            MockComponent(DrawingsPageToolbarDownloadComponent),
            MockComponent(DrawingsPageToolbarExportComponent),
            MockComponent(DrawingsPageToolbarSelectionComponent),
            MockComponent(DrawingsPageToolbarSetScaleComponent),
            MockComponent(DrawingsPageToolbarVersionComponent),
            MockComponent(DrawingsPageToolbarSortComponent),
            TranslocoPipe,
          ],
        },
      })
      .compileComponents();

    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingsPageToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should only render the add button section when there are no drawings', () => {
    noDrawings.set(true);

    createComponent();

    expect(fixture.debugElement.query(By.css('mep-drawings-page-toolbar-add'))).toBeTruthy();
    expect(fixture.debugElement.query(By.css('mep-drawing-filter-text'))).toBeNull();
  });

  it('should exclude drawings without an id when counting drawings', () => {
    const subject = createComponent();

    expect(subject.allDrawingsCount()).toBe(2);
    expect(subject.filteredDrawingsCount()).toBe(1);
  });

  it('should show the displaying x of y message when the filtered count differs from the total', () => {
    createComponent();

    const count = fixture.debugElement.query(By.css('[data-test-id="drawings-count"]'));
    expect(count.nativeElement.textContent).toContain('displayingXOfYDrawings');
  });

  it('should show the total drawings count when no filter is applied', () => {
    filteredActiveDrawings.set(allActiveDrawings());

    createComponent();

    const count = fixture.debugElement.query(By.css('[data-test-id="drawings-count"]'));
    expect(count.nativeElement.textContent).toContain('2');
  });

  it('should render the connect folders dropdown when the estimate has a project', () => {
    createComponent();

    expect(fixture.debugElement.query(By.css('mep-connect-drawings-folders-dropdown'))).toBeTruthy();
  });

  it('should not render the connect folders dropdown when the estimate has no project', () => {
    selectedEstimate.set({ projectId: NO_PROJECT } as Estimate);

    createComponent();

    expect(fixture.debugElement.query(By.css('mep-connect-drawings-folders-dropdown'))).toBeNull();
  });

  it('should render the AI button when an AI takeoff feature is enabled', () => {
    aiTakeoffSchedules.set(true);

    createComponent();

    expect(fixture.debugElement.query(By.css('mep-drawings-page-toolbar-ai'))).toBeTruthy();
  });

  it('should not render the AI button when all AI takeoff features are disabled', () => {
    createComponent();

    expect(fixture.debugElement.query(By.css('mep-drawings-page-toolbar-ai'))).toBeNull();
  });
});
