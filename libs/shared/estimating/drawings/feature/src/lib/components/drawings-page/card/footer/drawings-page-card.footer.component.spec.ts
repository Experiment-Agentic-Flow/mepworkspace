import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AIDetectionStatus } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoPipe, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoDatePipe } from '@jsverse/transloco-locale';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxTooltipModule } from 'devextreme-angular';
import { MockModule, MockPipe, MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { DrawingsPageCardFooterComponent } from './drawings-page-card.footer.component';

describe('DrawingsPageCardFooterComponent', () => {
  let component: DrawingsPageCardFooterComponent;
  let fixture: ComponentFixture<DrawingsPageCardFooterComponent>;
  let allActiveDrawings: WritableSignal<Drawing[]>;
  let aiDetections$: BehaviorSubject<AIDetectionStatus>;

  beforeEach(async () => {
    jest.resetAllMocks();
    allActiveDrawings = signal([
      { id: 'drawing-1', pngPath: 'drawing-1.png', hasAnnotations: false, createdDate: '2024-01-15' },
      { id: 'annotated-1', pngPath: 'annotated-1.png', hasAnnotations: true, createdDate: '2024-01-16' },
    ] as unknown as Drawing[]);
    aiDetections$ = new BehaviorSubject<AIDetectionStatus>({ pendingDrawingUrls: [], doneDrawingUrls: [] });

    await TestBed.configureTestingModule({
      imports: [
        DrawingsPageCardFooterComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: DrawingsFacade, useValue: MockService(DrawingsFacade, { allActiveDrawings }) },
        { provide: AutocountApi, useValue: MockService(AutocountApi, { aiDetections$ }) },
      ],
    })
      .overrideComponent(DrawingsPageCardFooterComponent, {
        set: {
          imports: [
            MockModule(AngularSvgIconModule),
            TranslocoPipe,
            MockPipe(TranslocoDatePipe, (value) => String(value)),
            MockModule(SharedUserInterfaceMepSpinnerModule),
            MockModule(DxTooltipModule),
          ],
        },
      })
      .compileComponents();

    component = undefined;
    fixture = undefined;
  });

  function createComponent(drawingId: string) {
    fixture = TestBed.createComponent(DrawingsPageCardFooterComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('drawingId', drawingId);
    fixture.detectChanges();
    return component;
  }

  it('should not report an AI takeoff when no detections match the drawing', () => {
    const subject = createComponent('drawing-1');

    expect(subject.hasAiTakeoff()).toBe(false);
    expect(subject.hasPendingAiTakeoff()).toBe(false);
  });

  it('should report a pending AI takeoff when a pending detection matches the drawing', () => {
    aiDetections$.next({ pendingDrawingUrls: ['drawing-1.png'], doneDrawingUrls: [] });

    const subject = createComponent('drawing-1');

    expect(subject.hasPendingAiTakeoff()).toBe(true);
    expect(subject.hasAiTakeoff()).toBe(true);
    expect(fixture.debugElement.query(By.css('[data-testId="pending-ai-takeoff-icon"]'))).toBeTruthy();
  });

  it('should report a completed AI takeoff when a done detection matches the drawing', () => {
    aiDetections$.next({ pendingDrawingUrls: [], doneDrawingUrls: ['drawing-1.png'] });

    const subject = createComponent('drawing-1');

    expect(subject.hasPendingAiTakeoff()).toBe(false);
    expect(subject.hasAiTakeoff()).toBe(true);
    expect(fixture.debugElement.query(By.css('[data-testId="done-ai-takeoff-icon"]'))).toBeTruthy();
  });

  it('should update an AI takeoff from in-progress to completed when the server status changes', () => {
    const subject = createComponent('drawing-1');

    aiDetections$.next({ pendingDrawingUrls: ['drawing-1.png'], doneDrawingUrls: [] });
    fixture.detectChanges();

    expect(subject.hasPendingAiTakeoff()).toBe(true);
    expect(fixture.debugElement.query(By.css('[data-testId="pending-ai-takeoff-icon"]'))).toBeTruthy();

    aiDetections$.next({ pendingDrawingUrls: [], doneDrawingUrls: ['drawing-1.png'] });
    fixture.detectChanges();

    expect(subject.hasPendingAiTakeoff()).toBe(false);
    expect(subject.hasAiTakeoff()).toBe(true);
    expect(fixture.debugElement.query(By.css('[data-testId="done-ai-takeoff-icon"]'))).toBeTruthy();
  });

  it('should render the uploaded date when the drawing is displayed', () => {
    createComponent('drawing-1');

    expect(fixture.nativeElement.textContent).toContain('2024-01-15');
  });
});
