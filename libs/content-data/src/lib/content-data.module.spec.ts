import { async, TestBed } from '@angular/core/testing';
import { ContentDataModule } from './content-data.module';

describe('ContentDataModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ContentDataModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ContentDataModule).toBeDefined();
  });
});
