import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { AccountComponent } from './account.component';
import { Store } from '@ngrx/store';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { Component } from '@angular/core';

@Component({ selector: 'mep-view', template: '' })
class MepViewTestDoubleComponent {

}

describe('AccountComponent', () => {
  let component: AccountComponent;
  let fixture: ComponentFixture<AccountComponent>;
  let storeStub: Store<{ }>;
  beforeEach(async(() => {
    storeStub = <any>{ select() { return of(); }, dispatch() {} };
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      declarations: [AccountComponent, MepViewTestDoubleComponent],
      providers: [{ provide: Store, useFactory: () => ({ dispatch: () => {} }) }]
    });
  }));
  

  beforeEach(() => {
    fixture = TestBed.createComponent(AccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  beforeEach(() => {
    storeStub = TestBed.get(Store);
  
    spyOn(storeStub, 'dispatch').and.callThrough();
  
    //fixture = TestBed.createComponent(component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
