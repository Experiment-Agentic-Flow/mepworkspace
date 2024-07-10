import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadPhaseComponent } from './load-phase.component';
import { LoadFacade } from '../../../../../data-access/src/lib/+state/load.facade';
import { MockService } from 'ng-mocks';
import { provideMockStore } from '@ngrx/store/testing';
import { RouterModule } from '@angular/router';
import { Phase } from '../../../../../../common/data-access/src/lib/common.models';
import { EMPTY } from 'rxjs';

describe('LoadPhaseComponent', () => {
  let component: LoadPhaseComponent;
  let fixture: ComponentFixture<LoadPhaseComponent>;
  let loadFacadeStub: LoadFacade;
  
  beforeEach(async () => {
    loadFacadeStub = MockService(LoadFacade);
    loadFacadeStub.phase$ = EMPTY;
    loadFacadeStub.fetchedPhaseOptions$ = EMPTY;
    spyOnAllFunctions(loadFacadeStub);
    await TestBed.configureTestingModule({
      imports: [LoadPhaseComponent, RouterModule.forRoot([])],
      providers: [{provide: LoadFacade, useValue: loadFacadeStub}, provideMockStore()]
    }).compileComponents();
  });

  function createComponent(){
    fixture = TestBed.createComponent(LoadPhaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should update phase', () => {
    createComponent();
    component.onClickPhase(Phase.SingleA)
    expect(loadFacadeStub.updatePhase).toHaveBeenCalled();
  });
});
