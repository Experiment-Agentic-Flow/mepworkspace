import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { VersionDrawingsProgressDialogComponent } from './version-drawings-progress-dialog.component';
import { MockModule } from 'ng-mocks';
import { DxPopupModule } from 'devextreme-angular';

describe('VersionDrawingsLinkComponent', () => {
  let component: VersionDrawingsProgressDialogComponent;
  let fixture: ComponentFixture<VersionDrawingsProgressDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VersionDrawingsProgressDialogComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(DxPopupModule),
      ],
      providers: [],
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
      spyOn(component.cancelClicked, 'emit');

      component.onCancelClicked();

      expect(component.cancelClicked.emit).toHaveBeenCalled();
    });
  });
});
