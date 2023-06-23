import { TestBed } from '@angular/core/testing';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { AutoRenameDrawingsSelectionComponent } from './auto-rename-drawings-selection.component';

describe('AutoRenameDrawingsSelectionComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AutoRenameDrawingsSelectionComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AutoRenameDrawingsSelectionComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should emit selectionCancelled when the cancel button is pressed', () => {
    const fixture = TestBed.createComponent(AutoRenameDrawingsSelectionComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.selectionCancelled, 'emit');
    component.onCancelButtonClicked();

    expect(component.selectionCancelled.emit).toHaveBeenCalled();
  });
});
