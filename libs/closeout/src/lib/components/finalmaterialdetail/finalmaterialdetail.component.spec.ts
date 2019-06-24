import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FinalmaterialdetailComponent } from './finalmaterialdetail.component';
import { CloseoutFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';

class MockRouter {
  navigate() {}
}

const mockRouter = new MockRouter();

describe('FinalmaterialdetailComponent', () => {
  let component: FinalmaterialdetailComponent;
  let fixture: ComponentFixture<FinalmaterialdetailComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  closeoutFacadeStub = <any> {
    subGroups$: of(),
    updateSub() {}
  }
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule], 
      declarations: [ FinalmaterialdetailComponent], 
      providers: [
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub},
        { provide: Router, useValue: mockRouter }
      ],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinalmaterialdetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate correctly with onViewPricedItems', () => {
    spyOn(mockRouter, 'navigate');
    component.onViewPricedItems();
    expect(mockRouter.navigate).toHaveBeenCalled();
  });
});
