import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ModelsContainerComponent } from './models-container.component';
import { ModelGridComponent } from '../../components/model-grid/model-grid.component';
import { MockComponent } from 'ng-mocks';

describe('ModelComponent', () => {
  let component: ModelsContainerComponent;
  let fixture: ComponentFixture<ModelsContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [ModelsContainerComponent, MockComponent(ModelGridComponent)],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ModelsContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
