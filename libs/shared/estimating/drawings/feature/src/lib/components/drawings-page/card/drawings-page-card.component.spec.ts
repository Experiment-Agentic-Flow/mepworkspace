import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { DrawingStatusSelectComponent } from '../../drawing-status-select/drawing-status-select.component';
import { DrawingsPageCardComponent } from './drawings-page-card.component';
import { DrawingsPageCardFooterComponent } from './footer/drawings-page-card.footer.component';
import { DrawingsPageCardScaleComponent } from './scale/drawings-page-card.scale.component';
import { DrawingsPageCardThumbnailComponent } from './thumbnail/drawings-page-card.thumbnail.component';
import { DrawingsPageCardTitleComponent } from './title/drawings-page-card.title.component';
import { DrawingsPageCardVersionsComponent } from './versions/drawings-page-card.versions.component';

describe('DrawingsPageCardComponent', () => {
  let component: DrawingsPageCardComponent;
  let fixture: ComponentFixture<DrawingsPageCardComponent>;
  let drawingsFacade: DrawingsFacade;
  let selectedDrawingIds: WritableSignal<Set<string>>;
  let allActiveDrawings: WritableSignal<Drawing[]>;

  beforeEach(async () => {
    jest.resetAllMocks();
    selectedDrawingIds = signal(new Set<string>());
    allActiveDrawings = signal([{ id: 'digital-1', pngPath: 'drawing.png' }, { id: 'no-drawing-1' }] as Drawing[]);
    drawingsFacade = MockService(DrawingsFacade, {
      selectedDrawingIds,
      allActiveDrawings,
      setSelectedDrawingIds: jest.fn(),
      toggleRangeSelectionAcrossFilteredDrawings: jest.fn(),
      toggleSelectedDrawing: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [DrawingsPageCardComponent],
      providers: [{ provide: DrawingsFacade, useValue: drawingsFacade }],
    })
      .overrideComponent(DrawingsPageCardComponent, {
        set: {
          imports: [
            MockModule(AngularSvgIconModule),
            MockModule(SharedUserInterfaceMepSpinnerModule),
            MockComponent(DrawingsPageCardFooterComponent),
            MockComponent(DrawingsPageCardScaleComponent),
            MockComponent(DrawingsPageCardThumbnailComponent),
            MockComponent(DrawingsPageCardTitleComponent),
            MockComponent(DrawingsPageCardVersionsComponent),
            MockComponent(DrawingStatusSelectComponent),
          ],
        },
      })
      .compileComponents();

    component = undefined;
    fixture = undefined;
  });

  function createComponent(drawingId: string) {
    fixture = TestBed.createComponent(DrawingsPageCardComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('drawingId', drawingId);
    fixture.detectChanges();
    return component;
  }

  it('should render the scale section when the drawing is digital', () => {
    createComponent('digital-1');

    expect(fixture.debugElement.query(By.css('mep-drawings-page-card-scale'))).toBeTruthy();
  });

  it('should not render the scale section when the drawing is not digital', () => {
    createComponent('no-drawing-1');

    expect(fixture.debugElement.query(By.css('mep-drawings-page-card-scale'))).toBeNull();
  });

  it('should toggle drawing selection when *not* holding shift', () => {
    const subject = createComponent('digital-1');

    const pointerEvent = new MouseEvent('mousedown', { shiftKey: false }) as PointerEvent;
    subject.onSelectionCheckboxClick(pointerEvent);

    expect(drawingsFacade.toggleSelectedDrawing).toHaveBeenCalledWith('digital-1');
  });

  it('should toggle *range* drawing selection when holding shift', () => {
    const subject = createComponent('digital-1');

    const pointerEvent = new MouseEvent('mousedown', { shiftKey: true }) as PointerEvent;
    subject.onSelectionCheckboxClick(pointerEvent);

    expect(drawingsFacade.toggleRangeSelectionAcrossFilteredDrawings).toHaveBeenCalledWith('digital-1');
  });

  it('should apply the selected host class when the drawing is selected', () => {
    selectedDrawingIds.set(new Set(['digital-1']));

    createComponent('digital-1');

    expect(fixture.nativeElement.classList.contains('selected')).toBe(true);
  });

  it('should check the selection checkbox when the drawing is selected', () => {
    selectedDrawingIds.set(new Set(['digital-1']));

    createComponent('digital-1');

    const checkbox = fixture.debugElement.query(By.css('input[type="checkbox"]'));
    expect(checkbox.nativeElement.checked).toBe(true);
  });
});
