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
  let allActiveDrawings: WritableSignal<Drawing[]>;

  beforeEach(async () => {
    jest.resetAllMocks();
    selectedDrawingIds = signal(new Set<string>());
    allActiveDrawings = signal([{ id: 'd1' }, { id: 'd2' }, { id: null }] as Drawing[]);
    drawingsFacade = MockService(DrawingsFacade, {
      selectedDrawingIds,
      allActiveDrawings,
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

  it('should exclude drawings without an id when computing all drawing ids', () => {
    const subject = createComponent();

    expect(subject.allDrawingIds()).toEqual(['d1', 'd2']);
  });

  it('should select all drawings when none are selected and the checkbox is toggled', () => {
    createComponent();
    const checkbox = fixture.debugElement.query(By.css('input[type="checkbox"]'));

    checkbox.nativeElement.dispatchEvent(new Event('change'));

    expect(drawingsFacade.setSelectedDrawingIds).toHaveBeenCalledWith(new Set(['d1', 'd2']));
  });

  it('should clear the selection when all drawings are selected and the checkbox is toggled', () => {
    selectedDrawingIds.set(new Set(['d1', 'd2']));
    const subject = createComponent();

    subject.toggleAllDrawingsSelection();

    expect(drawingsFacade.setSelectedDrawingIds).toHaveBeenCalledWith(new Set());
  });

  it('should check the checkbox when all drawings are selected', () => {
    selectedDrawingIds.set(new Set(['d1', 'd2']));

    createComponent();

    const checkbox = fixture.debugElement.query(By.css('input[type="checkbox"]'));
    expect(checkbox.nativeElement.checked).toBe(true);
    expect(checkbox.nativeElement.indeterminate).toBe(false);
  });

  it('should mark the checkbox indeterminate when only some drawings are selected', () => {
    selectedDrawingIds.set(new Set(['d1']));

    createComponent();

    const checkbox = fixture.debugElement.query(By.css('input[type="checkbox"]'));
    expect(checkbox.nativeElement.checked).toBe(false);
    expect(checkbox.nativeElement.indeterminate).toBe(true);
  });
});
