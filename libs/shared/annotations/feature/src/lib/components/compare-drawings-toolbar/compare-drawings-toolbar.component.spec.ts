import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

import { CompareDrawingsToolbarComponent } from './compare-drawings-toolbar.component';

describe('CompareDrawingsToolbarComponent', () => {
  let component: CompareDrawingsToolbarComponent;
  let fixture: ComponentFixture<CompareDrawingsToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.init()
      ],
      declarations: [CompareDrawingsToolbarComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  /* To be uncommented on ticket HON-13260
  it('should contain the names of the active drawings and the selected drawing that is to be compared', () => {
    component.activeDrawing = <any>{id: '1', name: 'dummy'};
    component.selectedDrawingToCompare = <any>{id: '2', name: 'dummy1'};
    const drawings = fixture.debugElement.nativeElement.querySelector('p');
    fixture.detectChanges();
    expect(drawings.textContent).toContain('dummy vs. dummy1');
  }); */

  it('should deactivate the drawing compare mode on click of cancel button', () => {
    spyOn(component.deactivateDrawingCompareModeInToolBar, 'emit');
    component.cancelDrawingCompare();
    expect(component.deactivateDrawingCompareModeInToolBar.emit).toHaveBeenCalled()
  });
});
