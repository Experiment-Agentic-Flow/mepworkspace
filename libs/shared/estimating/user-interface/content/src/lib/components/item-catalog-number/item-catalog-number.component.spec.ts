import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ItemCatalogNumberComponent } from './item-catalog-number.component';

describe('ItemCatalogNumberComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ItemCatalogNumberComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

  beforeEach(() => {});

  const setupFixture = () => {
    const fixture = TestBed.createComponent(ItemCatalogNumberComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('should create', () => {
    const fixture = setupFixture()
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display a translated field heading', () => {
    const fixture = setupFixture();   
    const fieldLabel = fixture.debugElement.query(By.css(`[data-test-label='itemCatalogNumber']`)).nativeElement as HTMLLabelElement;

    expect(fieldLabel.textContent).toEqual('en.sharedEstimatingUserInterfaceContent.itemCatalogNumber.catalogNumber');
  });

  it('should display the inputted catalog number', () => {
    const fixture = setupFixture();
    fixture.componentInstance.catalogNumber = 'item-catalog-number' 
    fixture.detectChanges();

    const textElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemCatalogNumber']`)).nativeElement as HTMLDivElement;

    expect(textElement.textContent).toEqual('item-catalog-number');
  });

  it('should display "--" when no catalog number exists', () => {
    const fixture = setupFixture();
    fixture.detectChanges();

    const textElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemCatalogNumber']`))
      .nativeElement as HTMLDivElement;

    expect(textElement.textContent).toEqual('--');
  });
});
