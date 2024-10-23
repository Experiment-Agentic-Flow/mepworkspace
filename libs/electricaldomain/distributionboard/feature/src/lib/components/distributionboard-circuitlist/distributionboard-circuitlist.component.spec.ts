import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { provideMockStore } from '@ngrx/store/testing';
import { ProtectivedeviceFacade } from 'libs/electricaldomain/protectivedevice/data-access/src/lib/+state/protectivedevice.facade';
import { MockService } from 'ng-mocks';
import { DistributionBoardFacade } from '../../../../../data-access/src/lib/+state/distributionboard.facade';
import { DistributionboardCircuitlistComponent } from './distributionboard-circuitlist.component';

describe('DistributionboardCircuitlistComponent', () => {
  let component: DistributionboardCircuitlistComponent;
  let fixture: ComponentFixture<DistributionboardCircuitlistComponent>;
  const dbFacadeStub = MockService(DistributionBoardFacade);
  let protectivedeviceFacadeStub: Partial<ProtectivedeviceFacade>;

  beforeEach(async () => {
    protectivedeviceFacadeStub = {
      getBulkCombinationOptions: jasmine.createSpy('getBulkCombinationOptions'),
    };

    await TestBed.configureTestingModule({
      imports: [
        DistributionboardCircuitlistComponent,
        RouterModule.forRoot([])
      ],
      providers: [
        { provide: DistributionBoardFacade, useFactory: () => dbFacadeStub },
        { provide: ProtectivedeviceFacade, useValue: protectivedeviceFacadeStub },
        provideMockStore()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardCircuitlistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
