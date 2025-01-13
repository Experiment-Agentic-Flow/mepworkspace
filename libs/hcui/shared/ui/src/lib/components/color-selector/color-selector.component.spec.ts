import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { ColorSelectorComponent } from './color-selector.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { By } from '@angular/platform-browser';

describe('ColorSelectorComponent', () => {
  let component: ColorSelectorComponent;
  let fixture: ComponentFixture<ColorSelectorComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      declarations: [ColorSelectorComponent],
      providers: [],
    }).compileComponents();
  }));

  beforeEach(() => {});

  it('should create', () => {
    fixture = TestBed.createComponent(ColorSelectorComponent);
    component = fixture.componentInstance;
    component.systemColor = 'red';
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should set popup styling via onContentReady()', () => {
    const fixture = TestBed.createComponent(ColorSelectorComponent);
    const component = fixture.componentInstance;
    const event = <any>{ component: { content() {} } };
    const contentSpy = jest.spyOn(event.component, 'content').mockReturnValue({ style: {} });

    component.onContentReady(event);

    expect(contentSpy).toHaveBeenCalled();
  });

  describe('Constructor', () => {
    it('should set colors property to the full list of colors', () => {
      fixture = TestBed.createComponent(ColorSelectorComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.colors.length).toEqual(15);
    });
  });

  it('should return the color when selected', () => {
    fixture = TestBed.createComponent(ColorSelectorComponent);
    component = fixture.componentInstance;
    component.systemColor = 'red';
    fixture.detectChanges();
    let selectedColor: string;
    component.selectedColor.subscribe((color: string) => (selectedColor = color));
    component.setColor('red');

    expect(selectedColor).toBe('red');
  });

  it('should not set the cursor to a pointer on the red square if red is the system colour', () => {
    const fixture = TestBed.createComponent(ColorSelectorComponent);
    const component = fixture.componentInstance;
    component.systemColor = '#DE1919';
    component.showPalette();
    fixture.detectChanges();
    const colorSquare = fixture.debugElement.query(By.css('[id$=DE1919]'));

    expect(colorSquare.classes.pointer).toBeFalsy();
  });

  it('should set the cursor to a pointer on the red square if red is not the system colour', () => {
    const fixture = TestBed.createComponent(ColorSelectorComponent);
    const component = fixture.componentInstance;
    component.systemColor = '#6E0707';
    component.showPalette();
    fixture.detectChanges();
    const colorSquare = fixture.debugElement.query(By.css('[id$=DE1919]'));

    expect(colorSquare.classes.pointer).toEqual(true);
  });

  it('should add the tick to the red square if red is the system colour', () => {
    const fixture = TestBed.createComponent(ColorSelectorComponent);
    const component = fixture.componentInstance;
    component.systemColor = '#DE1919';
    component.showPalette();
    fixture.detectChanges();
    const colorSquare = fixture.debugElement.query(By.css('[id$=DE1919]'));

    expect(colorSquare.children.length).toBeGreaterThan(0);
  });

  it('should not add the tick to the red square if red is not the system colour', () => {
    const fixture = TestBed.createComponent(ColorSelectorComponent);
    const component = fixture.componentInstance;
    component.systemColor = '#6E0707';
    component.showPalette();
    fixture.detectChanges();
    const colorSquare = fixture.debugElement.query(By.css('[id$=DE1919]'));

    expect(colorSquare.children.length).toBeLessThan(1);
  });

  describe('getNextAvailableColor', () => {
    it('should return the first color not in the list of used colors that exists in the list of colors', () => {
      const fixture = TestBed.createComponent(ColorSelectorComponent);
      const component = fixture.componentInstance;

      expect(component.getNextAvailableColor(['#6E0707', '#C97800', '#144707', '#000B69', '#45005F'])).toEqual(
        '#DE1919'
      );
    });

    it('should return the first color in the list of colors if all the colors have been used', () => {
      const fixture = TestBed.createComponent(ColorSelectorComponent);
      const component = fixture.componentInstance;

      expect(
        component.getNextAvailableColor([
          '#6E0707',
          '#C97800',
          '#144707',
          '#000B69',
          '#45005F',
          '#DE1919',
          '#E9C700',
          '#5CCF3D',
          '#1264DB',
          '#CF2DEC',
          '#FB824F',
          '#C7E26A',
          '#34A98D',
          '#6491D2',
          '#CD9FFC',
        ])
      ).toEqual('#6E0707');
    });
  });
});
