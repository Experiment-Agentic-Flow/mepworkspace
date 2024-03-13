import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionBoardComponent } from './distributionboard.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { DistributionBoardFacade } from '../../../../../data-access/src/lib/+state/distributionboard.facade';
import { provideMockStore } from '@ngrx/store/testing';

describe('DistributionboardComponent', () => {
  let component: DistributionBoardComponent;
  let fixture: ComponentFixture<DistributionBoardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionBoardComponent, BrowserAnimationsModule, RouterModule.forRoot([])],
      providers: [{provide: DistributionBoardFacade}, provideMockStore()]
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionBoardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
