import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { NewVersionDrawingsComponent } from './new-version-drawings-grid.component';

describe('VersionDrawingsComponent', () => {
  let component: NewVersionDrawingsComponent;
  let fixture: ComponentFixture<NewVersionDrawingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        VersionDrawingsComponent,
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
    fixture = TestBed.createComponent(VersionDrawingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.close, 'emit');
    spyOn(component.continueToLink, 'emit');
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

  describe('continueClicked', () => {
    it('should close the Version Drawings modal', () => {
      createComponent();
      component.continueClicked();

      expect(component.continueToLink.emit).toHaveBeenCalled();
    });
  });  
});
