import { ScrollingModule } from '@angular/cdk/scrolling';
import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DrawingsConfigService } from '@hcworkspace/shared/estimating/drawings/api';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { DrawingsPageCardComponent } from './card/drawings-page-card.component';
import { DrawingsPageComponent } from './drawings-page.component';
import { NoDrawingsComponent } from './no-drawings.component';
import { DrawingsPageToolbarComponent } from './toolbar/drawings-page-toolbar.component';

describe('DrawingsPageComponent', () => {
  let component: DrawingsPageComponent;
  let fixture: ComponentFixture<DrawingsPageComponent>;
  let drawingsFacade: DrawingsFacade;
  let noDrawings: WritableSignal<boolean>;
  let filteredActiveDrawings: WritableSignal<Drawing[]>;
  let isScaleChangeInProgress: WritableSignal<boolean>;
  let showSpinnerDuringScaleChange: WritableSignal<boolean>;

  beforeEach(async () => {
    jest.resetAllMocks();
    noDrawings = signal(false);
    filteredActiveDrawings = signal([{ id: 'd1' }, { id: 'd2' }, { id: null }] as Drawing[]);
    isScaleChangeInProgress = signal(false);
    showSpinnerDuringScaleChange = signal(false);
    drawingsFacade = MockService(DrawingsFacade, {
      noDrawings,
      filteredActiveDrawings,
      isScaleChangeInProgress,
      drawingsPageInitialized: jest.fn(),
      drawingsPageDestroyed: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [DrawingsPageComponent],
      providers: [
        { provide: DrawingsFacade, useValue: drawingsFacade },
        {
          provide: DrawingsConfigService,
          useValue: MockService(DrawingsConfigService, { showSpinnerDuringScaleChange }),
        },
        { provide: EstimatesApi, useValue: MockService(EstimatesApi, { selectedEstimateId: signal('estimate-1') }) },
      ],
    })
      .overrideComponent(DrawingsPageComponent, {
        set: {
          imports: [
            MockComponent(DrawingsPageCardComponent),
            MockComponent(DrawingsPageToolbarComponent),
            MockComponent(NoDrawingsComponent),
            ScrollingModule,
            MockModule(SharedUserInterfaceMepSpinnerModule),
          ],
        },
      })
      .compileComponents();

    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should notify the facade when the page initializes', () => {
    createComponent();

    expect(drawingsFacade.drawingsPageInitialized).toHaveBeenCalledWith('estimate-1');
  });

  it('should notify the facade when the page is destroyed', () => {
    createComponent();

    fixture.destroy();

    expect(drawingsFacade.drawingsPageDestroyed).toHaveBeenCalledWith('estimate-1');
  });

  it('should render the toolbar and the scroll viewport when drawings exist', () => {
    createComponent();

    expect(fixture.debugElement.query(By.css('mep-drawings-page-toolbar'))).toBeTruthy();
    expect(fixture.debugElement.query(By.css('cdk-virtual-scroll-viewport'))).toBeTruthy();
  });

  it('should not render the scroll viewport when there are no drawings', () => {
    noDrawings.set(true);

    createComponent();

    expect(fixture.debugElement.query(By.css('cdk-virtual-scroll-viewport'))).toBeNull();
  });

  it('should exclude drawings without an id when computing the filtered drawing ids', () => {
    const subject = createComponent();

    expect(subject['filteredDrawingIds']()).toEqual(['d1', 'd2']);
  });

  it('should be busy when a scale change is in progress and the spinner is enabled', () => {
    showSpinnerDuringScaleChange.set(true);
    isScaleChangeInProgress.set(true);

    const subject = createComponent();

    expect(subject['isBusy']()).toBe(true);
  });

  it('should not be busy when the spinner during scale change is disabled', () => {
    showSpinnerDuringScaleChange.set(false);
    isScaleChangeInProgress.set(true);

    const subject = createComponent();

    expect(subject['isBusy']()).toBe(false);
  });
});
