import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AutoRenameSelectionPreviewComponent } from './auto-rename-selection-preview.component';


describe('DrawingCompareSidePanelComponent', () => {

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        AutoRenameSelectionPreviewComponent,
      ]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AutoRenameSelectionPreviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should emit selectSnapshotArea when the snapshot area box is clicked', () => {
    const fixture = TestBed.createComponent(AutoRenameSelectionPreviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.selectSnapshotArea, 'emit');
    component.onSelectSnapshotBoxArea();

    expect(component.selectSnapshotArea.emit).toHaveBeenCalled();
  });
});
