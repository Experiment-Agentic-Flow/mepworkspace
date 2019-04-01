import { async, TestBed } from '@angular/core/testing';
import { CloseoutModule } from './closeout.module';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
describe('CloseoutModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [CloseoutModule, NgxDatatableModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(CloseoutModule).toBeDefined();
  });
});
