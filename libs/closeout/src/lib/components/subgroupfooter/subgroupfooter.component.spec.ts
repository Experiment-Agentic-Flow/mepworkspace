 import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SubgroupfooterComponent } from './subgroupfooter.component';
import { SubContractorGroup } from '@hcworkspace/persist';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

describe('SubgroupfooterComponent', () => {
  let component: SubgroupfooterComponent;
  let fixture: ComponentFixture<SubgroupfooterComponent>;

  let foo: SubContractorGroup;

  foo = { id: '',
    name: '',
    subtotal: 0,
    tax: 0,
    markup: 0,
    overhead: 9,
    calculated: true,
    subContractors: null,
    total: 0,
    deleted: false
  };
  
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports:[DevextremeTestDoublesModule],
      declarations: [ SubgroupfooterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    
    fixture = TestBed.createComponent(SubgroupfooterComponent);
    component = fixture.componentInstance;
    component.subContractorGroup = foo;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit', () => {
    spyOn(component.dataChanged, 'emit');
    component.onDataChange(null);
    fixture.detectChanges();
    expect(component.dataChanged.emit).toHaveBeenCalled();
  });

  it('should select all input with focusInAction', () => {

    // Building out mock elements since the DevExtreme stuff is populated async
    const mockParentEl = document.createElement("div");
    const mockEl = document.createElement("input");
    mockEl.className = "dx-texteditor-input";
    mockEl.value = "testword";
    mockParentEl.appendChild(mockEl);

    component.onFocusInAction({element: mockParentEl});

    expect(mockEl.selectionStart).toEqual(0);
    expect(mockEl.selectionEnd).toEqual(8);
  });
});
