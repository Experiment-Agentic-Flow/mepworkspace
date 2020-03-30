import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ColorselectorComponent } from './colorselector.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { By } from '@angular/platform-browser';
import { ColorSelectorService } from '../../services/colorselector.service';

describe('ColorselectorComponent', () => {
  let component: ColorselectorComponent;
  let fixture: ComponentFixture<ColorselectorComponent>;


  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      declarations: [ ColorselectorComponent ],
      providers: [
        { provide: ColorSelectorService, useValue: {
          getColorList(){
            return [ '#6E0707','#C97800','#144707','#000B69','#45005F','#DE1919','#E9C700','#5CCF3D','#1264DB'];
          }
         } },
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
   
  });

  it('should create', () => {
    fixture = TestBed.createComponent(ColorselectorComponent);
    component = fixture.componentInstance;
    component.systemColor = "red";
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('Constructor', () => {
    it('should set colors to the list of colors in the ColorselectorService', () => {
      fixture = TestBed.createComponent(ColorselectorComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      expect(component.colors).toEqual([ '#6E0707','#C97800','#144707','#000B69','#45005F','#DE1919','#E9C700','#5CCF3D','#1264DB']);
    });
  });
 
  it('should return the color when selected', () => {
    fixture = TestBed.createComponent(ColorselectorComponent);
    component = fixture.componentInstance;
    component.systemColor = "red";
    fixture.detectChanges();
    let selectedColor: string;
    component.selectedColor.subscribe( (color: string) => selectedColor = color );
    component.setColor('red');
    expect(selectedColor).toBe('red');
  }); 

  it('should not set the cursor to a pointer on the red square if red is the system colour', () => {
    const fixture = TestBed.createComponent(ColorselectorComponent);
    const component = fixture.componentInstance;
    component.systemColor = "#DE1919";
    component.showPalette();
    fixture.detectChanges();
    const colorSquare = fixture.debugElement.query(By.css('[id$=DE1919]'));
   
    expect(colorSquare.classes.pointer).toEqual(false);
  }); 

  it('should set the cursor to a pointer on the red square if red is not the system colour', () => {
    const fixture = TestBed.createComponent(ColorselectorComponent);
    const component = fixture.componentInstance;
    component.systemColor = "#6E0707";
    component.showPalette();
    fixture.detectChanges();
    const colorSquare = fixture.debugElement.query(By.css('[id$=DE1919]'));
       
    expect(colorSquare.classes.pointer).toEqual(true);
  });

  it('should add the tick to the red square if red is the system colour', () => {
    const fixture = TestBed.createComponent(ColorselectorComponent);
    const component = fixture.componentInstance;
    component.systemColor = "#DE1919";
    component.showPalette();
    fixture.detectChanges();
    const colorSquare = fixture.debugElement.query(By.css('[id$=DE1919]'));
  
    expect(colorSquare.children.length).toBeGreaterThan(0);
  }); 

  it('should not add the tick to the red square if red is not the system colour', () => {
    const fixture = TestBed.createComponent(ColorselectorComponent);
    const component = fixture.componentInstance;
    component.systemColor = "#6E0707";
    component.showPalette();
    fixture.detectChanges();
    const colorSquare = fixture.debugElement.query(By.css('[id$=DE1919]'));
  
    expect(colorSquare.children.length).toBeLessThan(1);
  });
 
  
});
