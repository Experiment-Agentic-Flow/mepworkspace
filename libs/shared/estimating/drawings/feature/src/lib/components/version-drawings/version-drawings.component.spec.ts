import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { VersionDrawingsComponent } from './version-drawings.component';

describe('VersionDrawingsComponent', () => {
  let component: VersionDrawingsComponent;
  let fixture: ComponentFixture<VersionDrawingsComponent>;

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
    it('should update workFlowStep', () => {
      createComponent();

      expect(component.showContinueButton).toBe(true);
      expect(component.showSelectInstructions).toBe(true);
      expect(component.showLinkInstructions).toBe(false);
      expect(component.showCopyAnnotationsButton).toBe(false);
      
      component.continueClicked();

      expect(component.showContinueButton).toBe(false);
      expect(component.showSelectInstructions).toBe(false);
      expect(component.showLinkInstructions).toBe(true);
      expect(component.showCopyAnnotationsButton).toBe(true);
    });
  });  

  describe('copyAnnotationsClicked', () => {
    it('should update workFlowStep', () => {
      createComponent();

      expect(component.showContinueButton).toBe(true);
      expect(component.showSelectInstructions).toBe(true);
      expect(component.showLinkInstructions).toBe(false);
      expect(component.showCopyAnnotationsButton).toBe(false);
      
      component.copyAnnotationsClicked();

      expect(component.showContinueButton).toBe(false);
      expect(component.showSelectInstructions).toBe(false);
      expect(component.showLinkInstructions).toBe(false);
      expect(component.showCopyAnnotationsButton).toBe(false);
    });
  });  

});
