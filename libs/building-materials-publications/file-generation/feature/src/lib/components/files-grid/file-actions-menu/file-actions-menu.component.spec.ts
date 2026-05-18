import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ExportFileActions,
  ExportFileStatus,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { FileActionsMenuComponent } from './file-actions-menu.component';

describe('FileActionsMenuComponent', () => {
  let fixture: ComponentFixture<FileActionsMenuComponent>;
  let component: FileActionsMenuComponent;

  beforeEach(async () => {
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [FileActionsMenuComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FileActionsMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return no actions when file status is not provided', () => {
    expect(component.actions()).toEqual([]);
  });

  it('should return expected actions when status is ready', () => {
    fixture.componentRef.setInput('fileStatus', ExportFileStatus.Ready);
    fixture.detectChanges();

    expect(component.actions().map((action) => action.value)).toEqual([
      ExportFileActions.Export,
      ExportFileActions.Merge,
      ExportFileActions.Delete,
    ]);
  });

  it('should return expected actions when status is merged', () => {
    fixture.componentRef.setInput('fileStatus', ExportFileStatus.Merged);
    fixture.detectChanges();

    expect(component.actions().map((action) => action.value)).toEqual([
      ExportFileActions.Export,
      ExportFileActions.Delete,
    ]);
  });

  it('should return expected actions when status is failed', () => {
    fixture.componentRef.setInput('fileStatus', ExportFileStatus.Failed);
    fixture.detectChanges();

    expect(component.actions().map((action) => action.value)).toEqual([ExportFileActions.Delete]);
  });

  it('should return expected actions when status is in progress', () => {
    fixture.componentRef.setInput('fileStatus', ExportFileStatus.InProgress);
    fixture.detectChanges();

    expect(component.actions().map((action) => action.value)).toEqual([]);
  });

  it('should show confirmation modal when delete action is selected', () => {
    const emitSpy = jest.spyOn(component.menuItemSelected, 'emit');

    component.itemSelected(ExportFileActions.Delete);

    expect(component.isShowConfirmationModal).toBe(true);
    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('should emit delete action when delete is confirmed', () => {
    const emitSpy = jest.spyOn(component.menuItemSelected, 'emit');
    component.itemSelected(ExportFileActions.Delete);

    component.confirmFileAction(true);

    expect(component.isShowConfirmationModal).toBe(false);
    expect(emitSpy).toHaveBeenCalledWith(ExportFileActions.Delete);
  });

  it('should not emit when delete is not confirmed', () => {
    const emitSpy = jest.spyOn(component.menuItemSelected, 'emit');
    component.itemSelected(ExportFileActions.Delete);

    component.confirmFileAction(false);

    expect(component.isShowConfirmationModal).toBe(false);
    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('should close dropdown and emit action when itemSelected is called with non-delete action', () => {
    const emitSpy = jest.spyOn(component.menuItemSelected, 'emit');

    component.itemSelected(ExportFileActions.Export);

    expect(emitSpy).toHaveBeenCalledWith(ExportFileActions.Export);
    expect(component.menuOpened()).toBe(false);
  });

  it('should toggle menuOpened when toggleMenu is called without argument', () => {
    component.toggleMenu();
    expect(component.menuOpened()).toBe(true);

    component.toggleMenu();
    expect(component.menuOpened()).toBe(false);
  });

  it('should set menuOpened to provided value when toggleMenu is called with argument', () => {
    component.toggleMenu(true);
    expect(component.menuOpened()).toBe(true);

    component.toggleMenu(false);
    expect(component.menuOpened()).toBe(false);
  });
});
