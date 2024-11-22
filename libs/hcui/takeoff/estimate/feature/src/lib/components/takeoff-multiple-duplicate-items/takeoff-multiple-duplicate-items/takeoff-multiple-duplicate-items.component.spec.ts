import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffMultipleDuplicateItemsComponent } from './takeoff-multiple-duplicate-items.component';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoTestingModule } from '@ngneat/transloco';

describe('TakeoffMultipleDuplicateItemsComponent', () => {
  let component: TakeoffMultipleDuplicateItemsComponent;
  let fixture: ComponentFixture<TakeoffMultipleDuplicateItemsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TakeoffMultipleDuplicateItemsComponent
      ],
      providers: [{ provide: TRANSLOCO_SCOPE, useValue: 'estimateTakeoffFeature' }]
    })
    .compileComponents();

  });

  function createComponent() {
    fixture = TestBed.createComponent(TakeoffMultipleDuplicateItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should close popup', () => {
    createComponent();
    const spy = jest.spyOn(component.isPopUpOpen, 'emit');

    component.closePopUp();

    expect(spy).toHaveBeenCalledWith(false);
  });
});
