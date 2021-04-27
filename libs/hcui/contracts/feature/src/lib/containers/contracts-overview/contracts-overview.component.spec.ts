import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ContractPanelComponent } from '@hcworkspace/hcui/contracts/ui';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { ContractsListComponent } from '../../components/contracts-list/contracts-list.component';
import { ContractsOverviewComponent } from './contracts-overview.component';


describe('ContractsOverviewComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        ContractsOverviewComponent, 
        MockComponent(ContractsListComponent),
        MockComponent(ContractPanelComponent)
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(ContractsOverviewComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display the create contract panel when the create contract button is clicked', () => {
    const fixture = TestBed.createComponent(ContractsOverviewComponent);
    fixture.detectChanges();

    const createNewContract = fixture.debugElement.query(By.css('#createNewContract')).nativeElement as HTMLButtonElement;
    createNewContract.click();
    fixture.detectChanges();
    
    const createContractPanel = fixture.debugElement.query(By.directive(ContractPanelComponent)).componentInstance as ContractPanelComponent;
    
    expect(createContractPanel.opened).toBeTruthy();
  })

});
