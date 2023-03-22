import { TestBed, waitForAsync } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ItemDescriptionComponent } from './item-description.component';

describe('ItemDescriptionComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, ReactiveFormsModule],
      declarations: [ItemDescriptionComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

  beforeEach(() => {});

  const setupFixture = () => {
    const fixture = TestBed.createComponent(ItemDescriptionComponent);
    fixture.detectChanges();
    return fixture;
  };

  it('should create', () => {
    const fixture = setupFixture();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display a translated field heading', () => {
    const fixture = setupFixture();
    const fieldLabel = fixture.debugElement.query(By.css(`[data-test-label='itemDescription']`))
      .nativeElement as HTMLLabelElement;

    expect(fieldLabel.textContent).toEqual('en.sharedEstimatingUserInterfaceContent.itemDescription.itemDescription ');
  });

  describe('Non-editable description (i.e. label)', () => {
    it('should display the description as a label', () => {
      const fixture = setupFixture();
      fixture.componentInstance.description = 'item-description';
      const component = fixture.componentInstance;
      component.isEditable = false;
      fixture.detectChanges();

      let textElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemDescriptionLabel']`))
        .nativeElement as HTMLDivElement;
      expect(textElement.textContent).toEqual(' item-description ');

      textElement = fixture.debugElement.query(By.css(`[id='itemDescriptionInput']`))?.nativeElement;
      expect(textElement).not.toBeDefined();

      textElement = fixture.debugElement.query(By.css(`[id='itemDescriptionTextArea']`))?.nativeElement;
      expect(textElement).not.toBeDefined();
    });

    it('should display "--" when no description exists', () => {
      const fixture = setupFixture();
      fixture.detectChanges();

      const textElement = fixture.debugElement.query(By.css(`[data-test-info-text='itemDescriptionLabel']`))
        .nativeElement as HTMLDivElement;
      expect(textElement.textContent).toEqual(' -- ');
    });
  });

  describe('Editable single line description (i.e. input control)', () => {
    it('should display the description in the input control', () => {
      const fixture = setupFixture();
      const component = fixture.componentInstance;
      component.isEditable = true;
      component.isMultiLine = false;
      component.form = new FormGroup({
        description: new FormControl()
      });
      fixture.detectChanges();

      let textElement = fixture.debugElement.query(
        By.css(`[data-test-info-text='itemDescriptionLabel']`)
      )?.nativeElement;
      expect(textElement).not.toBeDefined();

      textElement = fixture.debugElement.query(By.css(`[id='itemDescriptionInput']`)).nativeElement as HTMLDivElement;
      expect(textElement).toBeDefined();

      textElement = fixture.debugElement.query(By.css(`[id='itemDescriptionTextArea']`))?.nativeElement;
      expect(textElement).not.toBeDefined();
    });
  });

  describe('Editable multi-line description (i.e. text area control)', () => {
    it('should display the description in the text area control', () => {
      const fixture = setupFixture();
      const component = fixture.componentInstance;
      component.isEditable = true;
      component.isMultiLine = true;
      component.form = new FormGroup({
        description: new FormControl()
      });
      fixture.detectChanges();

      let textElement = fixture.debugElement.query(
        By.css(`[data-test-info-text='itemDescriptionLabel']`)
      )?.nativeElement;
      expect(textElement).not.toBeDefined();

      textElement = fixture.debugElement.query(By.css(`[id='itemDescriptionInput']`))?.nativeElement;
      expect(textElement).not.toBeDefined();

      textElement = fixture.debugElement.query(By.css(`[id='itemDescriptionTextArea']`))
        .nativeElement as HTMLDivElement;
      expect(textElement).toBeDefined();
    });
  });

  it('should emit itemDescriptionChanged event when description is edited', () => {
    const fixture = setupFixture();
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const itemDescriptionChangedSpy = spyOn(component.itemDescriptionChanged, 'emit');
    component.handleItemDescriptionChanged('');

    expect(itemDescriptionChangedSpy).toHaveBeenCalled();
  });

  describe('GET description control', () => {
    it('should get the description control', () => {
      const fixture = setupFixture();
      const component = fixture.componentInstance;
      component.form = new FormGroup({
        description: new FormControl()
      });
      fixture.detectChanges();

      const description = component.descriptionControl;

      expect(description).not.toBeNull();
    });
  });

});
