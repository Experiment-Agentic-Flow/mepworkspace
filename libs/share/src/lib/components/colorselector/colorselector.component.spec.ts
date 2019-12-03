import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ColorselectorComponent } from './colorselector.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { By } from '@angular/platform-browser';

describe('ColorselectorComponent', () => {
  let component: ColorselectorComponent;
  let fixture: ComponentFixture<ColorselectorComponent>;


  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      declarations: [ ColorselectorComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ColorselectorComponent);
    component = fixture.componentInstance;
    component.systemColor = "red";
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
 
  it('should return the color when selected', () => {
    let selectedColor: string;
    component.selectedColor.subscribe( (color: string) => selectedColor = color );
    component.setColor('red');
    expect(selectedColor).toBe('red');
  }); 
});
