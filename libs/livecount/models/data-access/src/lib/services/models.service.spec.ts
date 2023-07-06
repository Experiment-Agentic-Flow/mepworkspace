import { Store } from '@ngrx/store';
import { ModelsService } from './models.service';
import { TestBed } from '@angular/core/testing';

describe('ModelsService', () => {
  beforeEach(() => {
    const store: Store<any> = <any>{
      select: () => {},
    };
    TestBed.configureTestingModule({
      providers: [ModelsService, { provide: Store, useFactory: () => store }],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ModelsService);
    expect(subject).toBeTruthy();
  });

  describe('getModels',()=>{
   it('should return models',()=>{
    const subject: ModelsService = TestBed.inject(ModelsService);
    subject.loadModels('estimate-id').subscribe((models: any[]) => {
        expect(models.length).toEqual(3);
      });
   });    

  });
});
