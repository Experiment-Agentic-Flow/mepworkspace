import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { IconButtonComponent } from '@hcworkspace/shared/estimating/user-interface/icon-button';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoPipe, TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { Subject } from 'rxjs';
import { DrawingsPageToolbarDeleteComponent } from './drawings-page-toolbar.delete.component';

describe('DrawingsPageToolbarDeleteComponent', () => {
  let component: DrawingsPageToolbarDeleteComponent;
  let fixture: ComponentFixture<DrawingsPageToolbarDeleteComponent>;
  let drawingsFacade: DrawingsFacade;
  let dialogService: MepDialogService;
  let selectedDrawingIds: WritableSignal<Set<string>>;
  let allActiveDrawings: WritableSignal<Drawing[]>;
  let afterClosed$: Subject<boolean>;
  let customDialog: { show: jest.Mock };

  beforeEach(async () => {
    jest.resetAllMocks();
    selectedDrawingIds = signal(new Set<string>());
    allActiveDrawings = signal([
      { id: 'plain-1', hasAnnotations: false },
      { id: 'annotated-1', hasAnnotations: true },
    ] as Drawing[]);
    afterClosed$ = new Subject<boolean>();
    drawingsFacade = MockService(DrawingsFacade, {
      selectedDrawingIds,
      allActiveDrawings,
      deleteDrawings: jest.fn(),
    });
    dialogService = MockService(MepDialogService, {
      deleteConfirmation: jest.fn().mockReturnValue({ afterClosed$ }),
    });

    await TestBed.configureTestingModule({
      imports: [
        DrawingsPageToolbarDeleteComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: MepDialogService, useValue: dialogService },
      ],
    })
      .overrideComponent(DrawingsPageToolbarDeleteComponent, {
        set: { imports: [IconButtonComponent, TranslocoPipe] },
      })
      .compileComponents();

    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingsPageToolbarDeleteComponent);
    component = fixture.componentInstance;
    customDialog = { show: jest.fn() };
    component.dialogFns = { alert: jest.fn(), custom: jest.fn().mockReturnValue(customDialog) };
    fixture.detectChanges();
    return component;
  }

  it('should disable the delete button when no drawings are selected', () => {
    const subject = createComponent();

    expect(subject.isDisabled()).toBe(true);
  });

  it('should enable the delete button when drawings are selected', () => {
    selectedDrawingIds.set(new Set(['plain-1']));

    const subject = createComponent();

    expect(subject.isDisabled()).toBe(false);
  });

  it('should show the cannot-delete dialog when a selected drawing has annotations', () => {
    selectedDrawingIds.set(new Set(['annotated-1']));
    const subject = createComponent();

    subject.deleteSelectedDrawings();

    expect(subject.dialogFns.custom).toHaveBeenCalled();
    expect(customDialog.show).toHaveBeenCalled();
    expect(dialogService.deleteConfirmation).not.toHaveBeenCalled();
  });

  it('should delete the selected drawings when the confirmation dialog is accepted', () => {
    selectedDrawingIds.set(new Set(['plain-1']));
    const subject = createComponent();

    subject.deleteSelectedDrawings();
    afterClosed$.next(true);

    expect(drawingsFacade.deleteDrawings).toHaveBeenCalledWith(['plain-1']);
  });

  it('should not delete drawings when the confirmation dialog is dismissed', () => {
    selectedDrawingIds.set(new Set(['plain-1']));
    const subject = createComponent();

    subject.deleteSelectedDrawings();
    afterClosed$.next(false);

    expect(drawingsFacade.deleteDrawings).not.toHaveBeenCalled();
  });
});
