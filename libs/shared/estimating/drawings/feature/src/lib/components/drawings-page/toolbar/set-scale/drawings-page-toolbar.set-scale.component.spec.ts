import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { IconButtonComponent } from '@hcworkspace/shared/estimating/user-interface/icon-button';
import { TranslocoPipe, TranslocoTestingModule } from '@jsverse/transloco';
import { DxContextMenuModule, DxPopupModule } from 'devextreme-angular';
import { ItemClickEvent } from 'devextreme/ui/context_menu';
import ScrollView from 'devextreme/ui/scroll_view';
import { MockModule, MockService } from 'ng-mocks';
import { ScalesService } from '../../../../services/scales.service';
import { DrawingsPageToolbarSetScaleComponent } from './drawings-page-toolbar.set-scale.component';

describe('DrawingsPageToolbarSetScaleComponent', () => {
  let component: DrawingsPageToolbarSetScaleComponent;
  let fixture: ComponentFixture<DrawingsPageToolbarSetScaleComponent>;
  let drawingsFacade: DrawingsFacade;
  let selectedDrawingIds: WritableSignal<Set<string>>;
  let allActiveDrawings: WritableSignal<Drawing[]>;
  const scale = { id: 'scale-1', name: '1:100' } as Scale;

  beforeEach(async () => {
    jest.resetAllMocks();
    selectedDrawingIds = signal(new Set<string>());
    allActiveDrawings = signal([
      { id: 'plain-1', pngPath: 'drawing.png', hasAnnotations: false },
      { id: 'annotated-1', imagePath: 'image.png', hasAnnotations: true },
      { id: 'no-drawing-1' },
    ] as Drawing[]);
    drawingsFacade = MockService(DrawingsFacade, {
      selectedDrawingIds,
      allActiveDrawings,
      editMultipleDrawingsScale: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        DrawingsPageToolbarSetScaleComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: ScalesService, useValue: MockService(ScalesService, { scales: signal([scale]) }) },
      ],
    })
      .overrideComponent(DrawingsPageToolbarSetScaleComponent, {
        set: {
          imports: [MockModule(DxContextMenuModule), MockModule(DxPopupModule), IconButtonComponent, TranslocoPipe],
        },
      })
      .compileComponents();

    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingsPageToolbarSetScaleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should disable the button when no digital drawings are selected', () => {
    selectedDrawingIds.set(new Set(['no-drawing-1']));

    const subject = createComponent();

    expect(subject.isDisabled()).toBe(true);
  });

  it('should build the scales menu items when scales are available', () => {
    const subject = createComponent();

    expect(subject.scalesMenuData()).toEqual([{ id: 'scale-1', text: '1:100', scale }]);
  });

  it('should set the scale on the selected digital drawings when a scale is chosen', () => {
    selectedDrawingIds.set(new Set(['plain-1', 'no-drawing-1']));
    const subject = createComponent();

    subject.setSelectedDrawingsScale({ itemData: { scale } } as ItemClickEvent);

    expect(drawingsFacade.editMultipleDrawingsScale).toHaveBeenCalledWith(['plain-1'], scale);
    expect(subject.warningDialogVisible()).toBe(false);
  });

  it('should show the warning dialog when a selected drawing has annotations', () => {
    selectedDrawingIds.set(new Set(['plain-1', 'annotated-1']));
    const subject = createComponent();

    subject.setSelectedDrawingsScale({ itemData: { scale } } as ItemClickEvent);

    expect(subject.warningDialogVisible()).toBe(true);
    expect(drawingsFacade.editMultipleDrawingsScale).not.toHaveBeenCalled();
  });

  it('should do nothing when the clicked item has no scale', () => {
    selectedDrawingIds.set(new Set(['plain-1']));
    const subject = createComponent();

    subject.setSelectedDrawingsScale({ itemData: {} } as ItemClickEvent);

    expect(drawingsFacade.editMultipleDrawingsScale).not.toHaveBeenCalled();
  });

  it('should do nothing when no drawings are selected', () => {
    const subject = createComponent();

    subject.setSelectedDrawingsScale({ itemData: { scale } } as ItemClickEvent);

    expect(drawingsFacade.editMultipleDrawingsScale).not.toHaveBeenCalled();
  });

  it('should create a scroll view when a menu item renders in a submenu without one', () => {
    const subject = createComponent();
    const el = document.createElement('div');
    el.classList.add('dx-submenu');
    document.body.appendChild(el);
    const item = document.createElement('div');
    el.appendChild(item);

    const scrollView = subject.onScalesMenuItemRendered({ itemElement: item });

    expect(el.style.height).toBe('250px');
    expect(scrollView).toBeDefined();
    el.remove();
  });

  it('should not create a scroll view when the submenu already has one', () => {
    const subject = createComponent();
    const el = document.createElement('div');
    el.classList.add('dx-submenu');
    const item = document.createElement('div');
    el.appendChild(item);
    jest.spyOn(ScrollView, 'getInstance').mockReturnValue({} as ScrollView);

    const scrollView = subject.onScalesMenuItemRendered({ itemElement: item });

    expect(scrollView).toBeUndefined();
  });
});
