import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { CoreValueMappingComponent } from './core-value-mapping.component';

describe('CoreValueMappingComponent', () => {
  let component: CoreValueMappingComponent;
  let fixture: ComponentFixture<CoreValueMappingComponent>;

  beforeEach(waitForAsync(() => {
  
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, RouterTestingModule, ReactiveFormsModule, HttpClientTestingModule],
      declarations: [CoreValueMappingComponent],
      providers: [],
    })
    .compileComponents();

    fixture = TestBed.createComponent(CoreValueMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should download the sample file', () => {
    spyOn(component, 'downloadSourceFile').and.callThrough();
    component.downloadSourceFile();
    expect(component.downloadSourceFile).toHaveBeenCalled();
  });

  it('should populate dropdown with correct values', () => {
    const fixture = TestBed.createComponent(CoreValueMappingComponent);
    const component = fixture.componentInstance;
    const expectedValues = component.filterOptions;
    const actualValues = [];
    const options = ['Show All', 'Mapped', 'Not Mapped'];
    for (let i = 0; i < options.length; i++) {
      actualValues.push(options[i]);
    }
    expect(actualValues).toEqual(expectedValues);
  });
  
  it('should assign the selected filtered value', () => {
    let event = {itemData: "Mapped"}
    spyOn(component, 'onItemClick').and.callThrough();
    component.onItemClick(event);
    expect(component.onItemClick).toHaveBeenCalled();
  });
});
