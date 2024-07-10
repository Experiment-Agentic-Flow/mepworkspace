import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadConnectionComponent } from './load-connection.component';
import { MockService } from 'ng-mocks';
import { provideMockStore } from '@ngrx/store/testing';
import { LoadFacade } from '../../../../../data-access/src/lib/+state/load.facade';

describe('LoadConnectionComponent', () => {
  let component: LoadConnectionComponent;
  let fixture: ComponentFixture<LoadConnectionComponent>;
  const loadFacadeStub = MockService(LoadFacade);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadConnectionComponent],
      providers: [
        {provide: LoadFacade, useFactory: () => loadFacadeStub},
         provideMockStore()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoadConnectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
