import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { VersionDrawingsFailuresDialogComponent } from './version-drawings-failures-dialog.component';

describe('VersionDrawingsFailuresDialogComponent  ', () => {
  let component: VersionDrawingsFailuresDialogComponent;
  let fixture: ComponentFixture<VersionDrawingsFailuresDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VersionDrawingsFailuresDialogComponent],
      imports: [
        DevextremeTestDoublesModule,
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
    fixture = TestBed.createComponent(VersionDrawingsFailuresDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('onCloseClicked', () => {
    it('should emit that close was clicked', () => {
      createComponent();
      jest.spyOn(component.closeClicked, 'emit');

      component.onCloseClicked({});

      expect(component.closeClicked.emit).toHaveBeenCalled();
    });
  });

  describe('onRetryClicked', () => {
    it('should emit that retry was clicked', () => {
      createComponent();
      jest.spyOn(component.retryClicked, 'emit');

      component.onRetryClicked();

      expect(component.retryClicked.emit).toHaveBeenCalled();
    });
  });
});
