import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { VersionDrawingsLinkComponent } from './version-drawings-link.component';

describe('VersionDrawingsLinkComponent', () => {
  let component: VersionDrawingsLinkComponent;
  let fixture: ComponentFixture<VersionDrawingsLinkComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        VersionDrawingsLinkComponent,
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
});
