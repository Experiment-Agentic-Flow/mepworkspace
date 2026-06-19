import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { IconButtonComponent } from '@hcworkspace/shared/estimating/user-interface/icon-button';
import { TranslocoPipe, TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService, ngMocks } from 'ng-mocks';
import { ExportDrawingsComponent } from '../../../export-drawings/export-drawings.component';
import { DrawingsPageToolbarDownloadComponent } from './drawings-page-toolbar.download.component';

describe('DrawingsPageToolbarDownloadComponent', () => {
  let component: DrawingsPageToolbarDownloadComponent;
  let fixture: ComponentFixture<DrawingsPageToolbarDownloadComponent>;
  let drawingsFacade: DrawingsFacade;
  let selectedDrawingIds: WritableSignal<Set<string>>;
  let allActiveDrawings: WritableSignal<Drawing[]>;

  beforeEach(async () => {
    jest.resetAllMocks();
    selectedDrawingIds = signal(new Set<string>());
    allActiveDrawings = signal([
      { id: 'digital-1', imagePath: 'image.png' },
      { id: 'digital-2', pngPath: 'drawing.png' },
      { id: 'no-drawing-1' },
    ] as Drawing[]);
    drawingsFacade = MockService(DrawingsFacade, {
      selectedDrawingIds,
      allActiveDrawings,
    });

    await TestBed.configureTestingModule({
      imports: [
        DrawingsPageToolbarDownloadComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [{ provide: DrawingsFacade, useValue: drawingsFacade }],
    })
      .overrideComponent(DrawingsPageToolbarDownloadComponent, {
        set: {
          imports: [IconButtonComponent, MockComponent(ExportDrawingsComponent), TranslocoPipe],
        },
      })
      .compileComponents();

    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingsPageToolbarDownloadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should disable the download button when no digital drawings are selected', () => {
    selectedDrawingIds.set(new Set(['no-drawing-1']));

    const subject = createComponent();

    expect(subject.isDisabled()).toBe(true);
  });

  it('should enable the download button when a digital drawing is selected', () => {
    selectedDrawingIds.set(new Set(['digital-1']));

    const subject = createComponent();

    expect(subject.isDisabled()).toBe(false);
  });

  it('should render the export panel with the selected digital drawings when download is triggered', () => {
    selectedDrawingIds.set(new Set(['digital-1', 'digital-2', 'no-drawing-1']));
    const subject = createComponent();

    subject.downloadSelectedDrawings();
    fixture.detectChanges();

    const exportDrawings = fixture.debugElement.query(By.css('mep-export-drawings'));
    expect(ngMocks.input(exportDrawings, 'drawings')).toEqual([
      expect.objectContaining({ id: 'digital-1' }),
      expect.objectContaining({ id: 'digital-2' }),
    ]);
  });

  it('should remove the export panel when the export completes', () => {
    selectedDrawingIds.set(new Set(['digital-1']));
    const subject = createComponent();
    subject.downloadSelectedDrawings();
    fixture.detectChanges();
    const exportDrawings = fixture.debugElement.query(By.css('mep-export-drawings'));

    ngMocks.output(exportDrawings, 'done').emit();
    fixture.detectChanges();

    expect(subject.drawingsToDownload()).toBeUndefined();
    expect(fixture.debugElement.query(By.css('mep-export-drawings'))).toBeNull();
  });
});
