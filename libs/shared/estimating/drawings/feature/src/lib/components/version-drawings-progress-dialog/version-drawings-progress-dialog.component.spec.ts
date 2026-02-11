import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupComponent, DxTemplateDirective } from 'devextreme-angular';
import { MockComponent, MockDirective } from 'ng-mocks';
import { VersionDrawingsProgressDialogComponent } from './version-drawings-progress-dialog.component';

describe('VersionDrawingsLinkComponent', () => {
  let component: VersionDrawingsProgressDialogComponent;
  let fixture: ComponentFixture<VersionDrawingsProgressDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        VersionDrawingsProgressDialogComponent,
        MockComponent(DxPopupComponent),
        MockDirective(DxTemplateDirective),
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
      providers: [
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(VersionDrawingsProgressDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('onCancelClicked', () => {
    it('should emit that cancel was clicked', () => {
      createComponent();
      jest.spyOn(component.cancelClicked, 'emit');

      component.onCancelClicked();

      expect(component.cancelClicked.emit).toHaveBeenCalled();
    });
  });
});
