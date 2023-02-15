import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ItemDescriptionComponent } from './item-description.component';

describe('ItemDescriptionComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ItemDescriptionComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

  beforeEach(() => {});

  const setupFixture = () => {
    const fixture = TestBed.createComponent(ItemDescriptionComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('should create', () => {
    const fixture = setupFixture()
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display a translated field heading', () => {
    const fixture = setupFixture();   
    const fieldLabel = fixture.debugElement.query(By.css(`[data-test-label='itemDescription']`)).nativeElement as HTMLLabelElement;

    expect(fieldLabel.textContent).toEqual('en.sharedEstimatingUserInterfaceContent.itemDescription.itemDescription');
  });

  it('should display the inputted description', () => {
    const fixture = setupFixture();
    fixture.componentInstance.description = 'item-description' 
    fixture.detectChanges();

    const textElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemDescription']`)).nativeElement as HTMLDivElement;

    expect(textElement.textContent).toEqual('item-description');
  });

  it('should display "--" when no description exists', () => {
    const fixture = setupFixture();
    fixture.detectChanges();

    const textElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemDescription']`))
      .nativeElement as HTMLDivElement;

    expect(textElement.textContent).toEqual('--');
  });
});
