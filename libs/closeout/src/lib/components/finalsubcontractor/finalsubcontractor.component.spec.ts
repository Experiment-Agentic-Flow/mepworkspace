import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FinalsubcontractorComponent } from './finalsubcontractor.component';
import { SubContractorsPricingModel } from '@hcworkspace/data-models/estimate-models';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

class MockRouter {
  navigate() {}
}

const mockRouter = new MockRouter();

describe('FinalsubcontractorComponent', () => {
  let component: FinalsubcontractorComponent;
  let fixture: ComponentFixture<FinalsubcontractorComponent>;

  beforeEach(async(() => {

    TestBed.configureTestingModule({
      imports: [ DevextremeTestDoublesModule, HttpClientTestingModule, RouterTestingModule, TranslocoTestingModule, TranslocoLocaleModule.init() ],
      declarations: [ FinalsubcontractorComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
        { provide: Router, useValue: mockRouter }]
    })
    .compileComponents();
  }));

  beforeEach(() => {


    const dummySubContractorsPricingModel: SubContractorsPricingModel = {
      subtotal: 0,
      adjustment: 0,
      total: 0
    }

    fixture = TestBed.createComponent(FinalsubcontractorComponent);
    component = fixture.componentInstance;
    component.subContractorsPricingModel = dummySubContractorsPricingModel;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate correctly with onViewSubcontractor', () => {
    spyOn(mockRouter, 'navigate');

    component.onViewSubcontractor();

    expect(mockRouter.navigate).toHaveBeenCalled();
  });

  it('should emit with onDataChange call', () => {
    spyOn(component.subContractorsChanged, 'emit');
    component.onDataChange({});
    expect(component.subContractorsChanged.emit).toHaveBeenCalled();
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
