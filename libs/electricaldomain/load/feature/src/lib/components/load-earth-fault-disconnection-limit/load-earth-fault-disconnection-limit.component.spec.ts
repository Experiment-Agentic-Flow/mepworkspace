import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadEarthFaultDisconnectionLimitComponent } from './load-earth-fault-disconnection-limit.component';
import { LoadFacade } from '../../../../../data-access/src/lib/+state/load.facade';
import { MockService } from 'ng-mocks';
import { provideMockStore } from '@ngrx/store/testing';
import { RouterModule } from '@angular/router';
import { EMPTY } from 'rxjs';

describe('LoadEarthFaultDisconnectionLimitComponent', () => {
  let component: LoadEarthFaultDisconnectionLimitComponent;
  let fixture: ComponentFixture<LoadEarthFaultDisconnectionLimitComponent>;
  let loadFacadeStub: LoadFacade;

  beforeEach(async () => {
    loadFacadeStub = MockService(LoadFacade);
    loadFacadeStub.fetchedLoad$ = EMPTY;
    loadFacadeStub.earthFaultDisconnectionTimeOptions$ = EMPTY;
    spyOnAllFunctions(loadFacadeStub);
    await TestBed.configureTestingModule({
      imports: [LoadEarthFaultDisconnectionLimitComponent, RouterModule.forRoot([])],
      providers: [{provide: LoadFacade, useValue: loadFacadeStub}, provideMockStore()]
    }).compileComponents();
  });

  function createComponent(){
    fixture = TestBed.createComponent(LoadEarthFaultDisconnectionLimitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });
});
