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

    expect(component.actions().map((action) => action.value)).toEqual([
      ExportFileActions.Export,
      ExportFileActions.ReRun,
      ExportFileActions.Delete,
    ]);
  });

  it('should return expected actions when status is in progress', () => {
    fixture.componentRef.setInput('fileStatus', ExportFileStatus.InProgress);
    fixture.detectChanges();

    expect(component.actions().map((action) => action.value)).toEqual([ExportFileActions.Export]);
  });

  it('should emit selected action when itemSelected is called', () => {
    const emitSpy = jest.spyOn(component.menuItemSelected, 'emit');
    component.dropdownElement = undefined as unknown as typeof component.dropdownElement;

    component.itemSelected(ExportFileActions.Delete);

    expect(emitSpy).toHaveBeenCalledWith(ExportFileActions.Delete);
  });

  it('should close dropdown when itemSelected is called and dropdownElement is available', () => {
    const emitSpy = jest.spyOn(component.menuItemSelected, 'emit');
    component.dropdownElement = {
      nativeElement: {
        menuVisible: true,
      },
    } as unknown as typeof component.dropdownElement;

    component.itemSelected(ExportFileActions.Export);

    expect(emitSpy).toHaveBeenCalledWith(ExportFileActions.Export);
    expect(component.dropdownElement.nativeElement.menuVisible).toBe(false);
  });
});
