import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AdminpicklistComponent } from './adminpicklist.component';
import { DevExtremeModule } from 'devextreme-angular';
import { Component, Input } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PersistConfigService } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';

@Component({ selector: 'mep-picklist', template: '' })
class MeppicklistDoubleComponent {
  @Input() systems;
  @Input() allpicklists;
  @Input() manufacturers;
  @Input() beforeSavingSystem;
}

describe('AdminpicklistComponent', () => {
  let subject: AdminpicklistComponent;
  let fixture: ComponentFixture<AdminpicklistComponent>;
  let storeStub: Store<any>;

  beforeEach(async(() => {
    storeStub = <any>{ select() { return of(); }, dispatch() {}, pipe() {} };
    TestBed.configureTestingModule({
      imports: [
        DevExtremeModule,
        RouterTestingModule,
        HttpClientTestingModule,
      ],
      declarations: [AdminpicklistComponent, MeppicklistDoubleComponent],
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: PersistConfigService, useValue: {}},
       // { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {} }) },
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdminpicklistComponent);
    subject = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });
});
