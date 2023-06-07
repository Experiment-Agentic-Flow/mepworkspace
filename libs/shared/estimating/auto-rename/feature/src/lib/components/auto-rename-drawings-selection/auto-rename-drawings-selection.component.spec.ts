import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { AutoRenameDrawingsSelectionComponent } from './auto-rename-drawings-selection.component';


describe('AutoRenameDrawingsSelectionComponent', () => {

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        AutoRenameDrawingsSelectionComponent,
      ]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AutoRenameDrawingsSelectionComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should emit autoRenameSelectDialogCancelled when the cancel button is pressed', () => {
    const fixture = TestBed.createComponent(AutoRenameDrawingsSelectionComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.autoRenameSelectDialogCancelled, 'emit');
    component.onCancelButtonClicked();

    expect(component.autoRenameSelectDialogCancelled.emit).toHaveBeenCalled();
  });
});
