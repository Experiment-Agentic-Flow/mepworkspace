import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { DxPopupComponent, DxPopupModule, DxScrollViewComponent } from 'devextreme-angular';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { SelectModelPropertiesComponent } from '../select-model-properties/select-model-properties.component';

describe('AddModelsComponent', () => {
  let component: SelectModelPropertiesComponent;
  let fixture: ComponentFixture<SelectModelPropertiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        SelectModelPropertiesComponent,
        MockComponent(DxPopupComponent),
        MockComponent(DxScrollViewComponent),
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxPopupModule,
      ],
      providers: [
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(SelectModelPropertiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.close, 'emit');
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

});
