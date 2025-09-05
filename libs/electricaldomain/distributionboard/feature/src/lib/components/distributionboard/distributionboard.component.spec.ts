import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { DistributionBoardFacade } from '../../../../../data-access/src/lib/+state/distributionboard.facade';
import { DistributionBoardComponent } from './distributionboard.component';

describe('DistributionboardComponent', () => {
  let component: DistributionBoardComponent;
  let fixture: ComponentFixture<DistributionBoardComponent>;
  let dbFacadeStub: DistributionBoardFacade;

  function createComponent() {
    fixture = TestBed.createComponent(DistributionBoardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  beforeEach(async () => {
    dbFacadeStub = MockService(DistributionBoardFacade);
    await TestBed.configureTestingModule({
      imports: [
        DistributionBoardComponent,
        BrowserAnimationsModule,
        RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers: [{provide: DistributionBoardFacade, dbFacadeStub}, provideMockStore()]
    }).compileComponents();
  });

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should apply db changes', () => {
    createComponent();
    var spy = spyOn(dbFacadeStub, 'applyDbChanges');
    component.saveDb();
    expect(spy).toHaveBeenCalled;
  });
});
