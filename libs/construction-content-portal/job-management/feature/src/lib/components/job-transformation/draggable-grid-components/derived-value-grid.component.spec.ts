import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { DerivedValueGridComponent } from './derived-value-grid.component';

describe('DerivedValueGridComponent', () => {
  let component: DerivedValueGridComponent;
  let fixture: ComponentFixture<DerivedValueGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, RouterTestingModule, ReactiveFormsModule, HttpClientTestingModule],
      declarations: [DerivedValueGridComponent],
      providers: [],
    }).compileComponents();

    fixture = TestBed.createComponent(DerivedValueGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should reoader the derived Value grid', () => {
    component.derivedValue = [
      {
        derivedValueName: 'Attribute Value 1',
        derivedSampleValue: 'ANSI Code,Amperage Rating',
        id: 1,
      },
      {
        derivedValueName: 'Attribute Value 2',
        derivedSampleValue: 'ANSI Code,Amperage Rating',
        id: 2,
      },
      {
        derivedValueName: 'Attribute Value 3',
        derivedSampleValue: 'ANSI Code,Amperage Rating',
        id: 3,
      },
    ];
    const componentStub = {
      component: {
        getVisibleRows() {
          return [{ data: { id: 'destFolderId' } }, { data: { id: 'otherFolder' } }];
        },
      },
      itemData: {
        derivedValueName: 'Attribute Value 3',
        derivedValueValue: 'ANSI Code,Amperage Rating',
        id: 3,
      },
      toIndex: 1,
    };
    spyOn(component, 'onReorderDerivedValue').and.callThrough();
    component.onReorderDerivedValue(componentStub);
    expect(component.onReorderDerivedValue).toHaveBeenCalled();
  });
});
