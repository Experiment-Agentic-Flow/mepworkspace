import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DrawingAutoRenameSidePanelComponent } from './auto-rename-drawing-side-panel.component';

describe('DrawingAutoRenameSidePanelComponent', () => {

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        DrawingAutoRenameSidePanelComponent,
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(DrawingAutoRenameSidePanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should emit drawingComparePanelCancelled when panel is closed', () => {
    const fixture = TestBed.createComponent(DrawingAutoRenameSidePanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.drawingAutoRenamePanelCancelled, 'emit');
    component.onPanelClosedClicked();

    expect(component.isOpen).toBeFalse();
    expect(component.drawingAutoRenamePanelCancelled.emit).toHaveBeenCalled();
  });

  it('should emit drawingComparePanelCancelled when cancel button is pressed', () => {
    const fixture = TestBed.createComponent(DrawingAutoRenameSidePanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.drawingAutoRenamePanelCancelled, 'emit');
    component.onCancelButtonClicked();

    expect(component.isOpen).toBeFalse();
    expect(component.drawingAutoRenamePanelCancelled.emit).toHaveBeenCalled();
  });

  it('should emit drawingAutoRenameOpenSelectionDialog when the continue button is pressed', () => {
    const fixture = TestBed.createComponent(DrawingAutoRenameSidePanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.drawingAutoRenameOpenSelectionDialog, 'emit');
    component.onContinueButtonClicked();

    expect(component.drawingAutoRenameOpenSelectionDialog.emit).toHaveBeenCalled();
  });

 
});
