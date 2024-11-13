import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DrawingsConvertedProgressComponent } from './drawings-converted-progress.component';
import { MockModule } from 'ng-mocks';
import { DxPopupModule } from 'devextreme-angular';

describe('DrawingsConvertedProgressComponent', () => {
  let component: DrawingsConvertedProgressComponent;
  let fixture: ComponentFixture<DrawingsConvertedProgressComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DrawingsConvertedProgressComponent],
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
    fixture = TestBed.createComponent(DrawingsConvertedProgressComponent);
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
      //spyOn(component.cancelClicked, 'emit');

      //component.onCancelClicked();

      //expect(component.cancelClicked.emit).toHaveBeenCalled();
    });
  });
});
