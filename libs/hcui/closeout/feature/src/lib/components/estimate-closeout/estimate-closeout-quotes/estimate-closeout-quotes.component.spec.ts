import { TestBed } from '@angular/core/testing';
import { CloseoutFacade, SubContractorGroup } from '@hcworkspace/hcui/closeout/data-access';
import { NEVER, of } from 'rxjs';
import { EstimateCloseoutQuotesComponent } from './estimate-closeout-quotes.component';
import { MockComponent, MockService } from 'ng-mocks';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SubgrouplistComponent } from '../../subgrouplist/subgrouplist.component';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

describe('EstimateCloseoutQuotesComponent', () => {

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EstimateCloseoutQuotesComponent],
      providers: [       
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });
});
