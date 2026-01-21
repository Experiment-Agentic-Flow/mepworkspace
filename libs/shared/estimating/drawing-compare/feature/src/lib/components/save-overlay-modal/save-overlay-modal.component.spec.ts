import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { SaveOverlayModalComponent } from './save-overlay-modal.component';

describe('SaveOverlayModalComponent', () => {
  let component: SaveOverlayModalComponent;
  let fixture: ComponentFixture<SaveOverlayModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
      declarations: [SaveOverlayModalComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SaveOverlayModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set input to empty object', () => {
    jest.spyOn(component.data, 'primaryCallback');
    jest.spyOn(component.data, 'secondaryCallback');
    jest.spyOn(component.data, 'submitButtonIsEnabled');

    component.data.primaryCallback();
    component.data.secondaryCallback();
    component.data.submitButtonIsEnabled();


    expect(component.data.primaryCallback).toHaveBeenCalled()
    expect(component.data.secondaryCallback).toHaveBeenCalled()
    expect(component.data.submitButtonIsEnabled).toHaveBeenCalled()
  });
});
