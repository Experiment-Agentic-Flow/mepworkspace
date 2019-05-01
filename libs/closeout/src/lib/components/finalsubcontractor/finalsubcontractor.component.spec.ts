import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FinalsubcontractorComponent } from './finalsubcontractor.component';
import { SubContractorsPricingModel } from '@hcworkspace/persist';

describe('FinalsubcontractorComponent', () => {
  let component: FinalsubcontractorComponent;
  let fixture: ComponentFixture<FinalsubcontractorComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, HttpClientTestingModule],
      declarations: [ FinalsubcontractorComponent ]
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
});
