import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { DrawingsPageToolbarSelectionComponent } from './drawings-page-toolbar.selection.component';

describe('DrawingsPageToolbarSelectionComponent', () => {
  let component: DrawingsPageToolbarSelectionComponent;
  let fixture: ComponentFixture<DrawingsPageToolbarSelectionComponent>;
  let drawingsFacade: DrawingsFacade;
  let selectedDrawingIds: WritableSignal<Set<string>>;
  let filteredActiveDrawings: WritableSignal<Drawing[]>;

  beforeEach(async () => {
    jest.resetAllMocks();
    selectedDrawingIds = signal(new Set<string>());
    filteredActiveDrawings = signal([{ id: 'd1' }, { id: 'd2' }, { id: null }] as Drawing[]);
    drawingsFacade = MockService(DrawingsFacade, {
      selectedDrawingIds,
      filteredActiveDrawings,
      setSelectedDrawingIds: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        DrawingsPageToolbarSelectionComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [{ provide: DrawingsFacade, useValue: drawingsFacade }],
    }).compileComponents();

    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingsPageToolbarSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should exclude drawings without an id when computing filtered drawing ids', () => {
    const subject = createComponent();

    expect(subject.filteredDrawingIds()).toEqual(['d1', 'd2']);
  });

  it('should select all displayed drawings when none are selected and the checkbox is toggled', () => {
    createComponent();
    const checkbox = fixture.debugElement.query(By.css('input[type="checkbox"]'));

    checkbox.nativeElement.dispatchEvent(new Event('change'));

    expect(drawingsFacade.setSelectedDrawingIds).toHaveBeenCalledWith(new Set(['d1', 'd2']));
  });

  it('should retain hidden selections when all displayed drawings are deselected', () => {
    selectedDrawingIds.set(new Set(['d1', 'd2', 'hidden-drawing']));
    const subject = createComponent();

    subject.toggleAllDrawingsSelection();

    expect(drawingsFacade.setSelectedDrawingIds).toHaveBeenCalledWith(new Set(['hidden-drawing']));
  });

  it('should retain hidden selections when all displayed drawings are selected', () => {
    selectedDrawingIds.set(new Set(['hidden-drawing']));

    createComponent().toggleAllDrawingsSelection();

    expect(drawingsFacade.setSelectedDrawingIds).toHaveBeenCalledWith(new Set(['hidden-drawing', 'd1', 'd2']));
  });

  it('should check the checkbox when all displayed drawings are selected', () => {
    selectedDrawingIds.set(new Set(['d1', 'd2', 'hidden-drawing']));

    createComponent();

    const checkbox = fixture.debugElement.query(By.css('input[type="checkbox"]'));
    expect(checkbox.nativeElement.checked).toBe(true);
    expect(checkbox.nativeElement.indeterminate).toBe(false);
  });

  it('should mark the checkbox indeterminate when only some displayed drawings are selected', () => {
    selectedDrawingIds.set(new Set(['d1', 'hidden-drawing']));

    createComponent();

    const checkbox = fixture.debugElement.query(By.css('input[type="checkbox"]'));
    expect(checkbox.nativeElement.checked).toBe(false);
    expect(checkbox.nativeElement.indeterminate).toBe(true);
  });

  it('should leave the checkbox unchecked when only hidden drawings are selected', () => {
    selectedDrawingIds.set(new Set(['hidden-drawing']));

    createComponent();

    const checkbox = fixture.debugElement.query(By.css('input[type="checkbox"]'));
    expect(checkbox.nativeElement.checked).toBe(false);
    expect(checkbox.nativeElement.indeterminate).toBe(false);
  });

  it('should display the total selected count and hidden selected count when selected drawings are filtered out', () => {
    selectedDrawingIds.set(new Set(['d1', 'd2', 'hidden-drawing']));

    createComponent();

    const selectionText = fixture.debugElement.query(By.css('label')).nativeElement.textContent;
    expect(selectionText).toContain('3');
    expect(selectionText).toContain('drawingsFeature.drawings.selected');
    expect(selectionText).toContain('(1 drawingsFeature.drawings.hidden)');
  });

  it('should omit the hidden selected count when all selected drawings are displayed', () => {
    selectedDrawingIds.set(new Set(['d1', 'd2']));

    createComponent();

    const selectionText = fixture.debugElement.query(By.css('label')).nativeElement.textContent;
    expect(selectionText).not.toContain('drawingsFeature.drawings.hidden');
  });
});
