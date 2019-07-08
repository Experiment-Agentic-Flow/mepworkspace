import { async, TestBed } from '@angular/core/testing';
import { EsTreeViewModule } from './es-tree-view.module';

describe('EsTreeViewModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [EsTreeViewModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(EsTreeViewModule).toBeDefined();
  });
});
