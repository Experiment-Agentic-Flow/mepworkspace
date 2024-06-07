import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { VersionDrawingsLinkComponent } from './version-drawings-link.component';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { MockComponent } from 'ng-mocks';
import { NewVersionDrawingsGridComponent } from '../new-version-drawings/new-version-drawings-grid.component';
import { VersionDrawingsSelectionGridComponent } from '../version-drawings-selection-grid/version-drawings-selection-grid.component';

describe('VersionDrawingsLinkComponent', () => {
  let component: VersionDrawingsLinkComponent;
  let fixture: ComponentFixture<VersionDrawingsLinkComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        VersionDrawingsLinkComponent,
        MockComponent(NewVersionDrawingsGridComponent),
        MockComponent(VersionDrawingsSelectionGridComponent),        
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(VersionDrawingsLinkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.close, 'emit');
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('cancelClicked', () => {
    it('should close the Version Drawings modal', () => {
      createComponent();
      component.cancelClicked();

      expect(component.close.emit).toHaveBeenCalled();
    });
  });

  describe('onDrawingSelected', () => {
    it('should close the Version Drawings modal', () => {
      createComponent();
      component.selectedDrawings = [ { name: 'hello', id: '1234'}, { name: 'goodbye', id: '5678'}] as Drawing[];
      component.onDrawingSelected('5678');

      expect(component.selectedCurrentDrawing.name).toBe('goodbye');
    });
  });
});
