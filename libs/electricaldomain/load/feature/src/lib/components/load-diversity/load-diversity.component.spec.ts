import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadDiversityComponent } from './load-diversity.component';
import { LoadFacade } from '../../../../../data-access/src/lib/+state/load.facade';
import { MockService } from 'ng-mocks';
import { provideMockStore } from '@ngrx/store/testing';
import { RouterModule } from '@angular/router';

describe('LoadDiversityComponent', () => {
  let component: LoadDiversityComponent;
  let fixture: ComponentFixture<LoadDiversityComponent>;
  let loadFacadeStub: LoadFacade;

  beforeEach(async () => {
    loadFacadeStub = MockService(LoadFacade);
    await TestBed.configureTestingModule({
      imports: [LoadDiversityComponent, RouterModule.forRoot([])],
      providers: [{provide: LoadFacade, loadFacadeStub}, provideMockStore()]
    }).compileComponents();
  });

  function createComponent(){
    fixture = TestBed.createComponent(LoadDiversityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });
});
