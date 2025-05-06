import { TestBed } from '@angular/core/testing';
import { EstimateCloseoutQuotesComponent } from './estimate-closeout-quotes.component';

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
