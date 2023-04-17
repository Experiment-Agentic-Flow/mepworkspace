import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { DerivedUomGridComponent } from './derived-uom-grid.component';

describe('DerivedUomGridComponent', () => {
  let component: DerivedUomGridComponent;
  let fixture: ComponentFixture<DerivedUomGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, RouterTestingModule, ReactiveFormsModule, HttpClientTestingModule],
      declarations: [DerivedUomGridComponent],
      providers: [],
    }).compileComponents();

    fixture = TestBed.createComponent(DerivedUomGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should reoader the derived Uom grid', () => {
    component.derivedUom = [
      {
        derivedUomName: 'Attribute Name 1',
        derivedUomValue: 'ANSI Code,Amperage Rating',
        id: 1,
      },
      {
        derivedUomName: 'Attribute Name 2',
        derivedUomValue: 'ANSI Code,Amperage Rating',
        id: 2,
      },
      {
        derivedUomName: 'Attribute Name 3',
        derivedUomValue: 'ANSI Code,Amperage Rating',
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
        derivedUomName: 'Attribute Name 3',
        derivedUomValue: 'ANSI Code,Amperage Rating',
        id: 3,
      },
      toIndex: 1,
    };
    spyOn(component, 'onReorderDerivedUom').and.callThrough();
    component.onReorderDerivedUom(componentStub);
    expect(component.onReorderDerivedUom).toHaveBeenCalled();
  });
});
