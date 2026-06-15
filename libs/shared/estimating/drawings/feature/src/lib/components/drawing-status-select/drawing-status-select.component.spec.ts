import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, StatusType } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';

import { DrawingStatusSelectComponent } from './drawing-status-select.component';

describe('DrawingStatusSelectComponent', () => {
  let component: DrawingStatusSelectComponent;
  let fixture: ComponentFixture<DrawingStatusSelectComponent>;
  let drawingsFacade: DrawingsFacade;

  beforeEach(async () => {
    jest.resetAllMocks();
    drawingsFacade = MockService(DrawingsFacade, {
      allActiveDrawings: signal([] as Drawing[]),
      editDrawingStatus: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        DrawingStatusSelectComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: DrawingsFacade, useValue: drawingsFacade }, provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent(drawingId = 'drawing-1', isReadonly = false, variant: 'regular' | 'compact' = 'regular') {
    fixture = TestBed.createComponent(DrawingStatusSelectComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('drawingId', drawingId);
    fixture.componentRef.setInput('isReadonly', isReadonly);
    fixture.componentRef.setInput('variant', variant);
    fixture.detectChanges();
    return component;
  }

  it('should create when the drawing exists', () => {
    drawingsFacade.allActiveDrawings = signal([{ id: 'drawing-1', status: StatusType.None } as Drawing]);

    const subject = createComponent();

    expect(subject).toBeTruthy();
    expect(subject.selectedStatusItem()).toEqual({
      id: StatusType.None,
      text: 'drawingsFeature.newDrawingList.drawingStatus.none',
      cssClass: 'drawing-status-badge--none',
    });
  });

  it('should render the selected status as a colored badge when collapsed', () => {
    drawingsFacade.allActiveDrawings = signal([{ id: 'drawing-1', status: StatusType.InProgress } as Drawing]);

    createComponent();

    const badge = fixture.nativeElement.querySelector('.drawing-status-badge-selected');
    expect(badge).toBeTruthy();
    expect(badge.textContent.trim()).toBe('drawingsFeature.newDrawingList.drawingStatus.inProgress');
    expect(badge.classList.contains('drawing-status-badge--in-progress')).toBe(true);
  });

  it('should render only a readonly badge when readonly is enabled', () => {
    drawingsFacade.allActiveDrawings = signal([{ id: 'drawing-1', status: StatusType.Complete } as Drawing]);

    createComponent('drawing-1', true);

    expect(fixture.nativeElement.querySelector('ng-select')).toBeFalsy();
    const badge = fixture.nativeElement.querySelector('.drawing-status-badge-readonly');
    expect(badge).toBeTruthy();
    expect(badge.textContent.trim()).toBe('drawingsFeature.newDrawingList.drawingStatus.complete');
  });

  it('should apply the compact variant host class when requested', () => {
    drawingsFacade.allActiveDrawings = signal([{ id: 'drawing-1', status: StatusType.None } as Drawing]);

    createComponent('drawing-1', false, 'compact');

    expect(fixture.nativeElement.classList.contains('drawing-status-select--compact')).toBe(true);
    expect(fixture.nativeElement.classList.contains('drawing-status-select--regular')).toBe(false);
  });

  it('should filter new version out when the current status is not new version', () => {
    drawingsFacade.allActiveDrawings = signal([{ id: 'drawing-1', status: StatusType.InProgress } as Drawing]);

    const subject = createComponent();

    expect(subject.statusItems()).toEqual([
      {
        id: StatusType.None,
        text: 'drawingsFeature.newDrawingList.drawingStatus.none',
        cssClass: 'drawing-status-badge--none',
      },
      {
        id: StatusType.InProgress,
        text: 'drawingsFeature.newDrawingList.drawingStatus.inProgress',
        cssClass: 'drawing-status-badge--in-progress',
      },
      {
        id: StatusType.Complete,
        text: 'drawingsFeature.newDrawingList.drawingStatus.complete',
        cssClass: 'drawing-status-badge--complete',
      },
    ]);
  });

  it('should keep new version available when the current status is new version', () => {
    drawingsFacade.allActiveDrawings = signal([{ id: 'drawing-1', status: StatusType.NewVersion } as Drawing]);

    const subject = createComponent();

    expect(subject.statusItems()).toEqual(subject['allStatusItems']());
  });

  it('should call editDrawingStatus when a different status is selected', () => {
    drawingsFacade.allActiveDrawings = signal([{ id: 'drawing-1', status: StatusType.None } as Drawing]);
    const subject = createComponent();

    subject.onChange({
      id: StatusType.Complete,
      text: 'drawingsFeature.newDrawingList.drawingStatus.complete',
      cssClass: 'drawing-status-badge--complete',
    });

    expect(drawingsFacade.editDrawingStatus).toHaveBeenCalledWith('drawing-1', StatusType.Complete, StatusType.None);
  });
});
