import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PurchaseListItemComponent } from './purchase-list-item.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { PurchaseListItemType } from '@hcworkspace/sxmobile/projects/model';

describe('PurchaseListItemComponent', () => {
  let component: PurchaseListItemComponent;
  let fixture: ComponentFixture<PurchaseListItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [PurchaseListItemComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PurchaseListItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should accept isPresetList as input', () => {
    component.isPresetList = true;
    fixture.detectChanges();

    expect(component.isPresetList).toBe(true);
  });

  it('should accept type as input', () => {
    component.type = 'shopping';
    fixture.detectChanges();

    expect(component.type).toBe('shopping');
  });

  it('should have PurchaseListItemType available', () => {
    expect(component.PurchaseListItemType).toEqual(PurchaseListItemType);
  });
});
