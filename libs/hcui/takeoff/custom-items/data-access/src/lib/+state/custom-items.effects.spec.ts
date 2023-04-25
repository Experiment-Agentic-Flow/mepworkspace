// import { TakeoffCustomItemsEffects } from './custom-items.effects';
// import { CustomItemDataSourceBuilderService } from './../services/custom-item-datasource-builder.service';

// import { HttpClientTestingModule } from '@angular/common/http/testing';
// import { TestBed } from '@angular/core/testing';

// import { TranslocoTestingModule} from '@ngneat/transloco';
// import { provideMockActions } from '@ngrx/effects/testing';
// import { provideMockStore } from '@ngrx/store/testing';

// import { MockService } from 'ng-mocks';
// import { EMPTY, Observable, of, throwError } from 'rxjs';

// describe('AssembliesEffects', () => {
//   let actions$: Observable<any>;
//   let customItemDataSourceBuilderService: CustomItemDataSourceBuilderService;

//   beforeEach(() => {
//     customItemDataSourceBuilderService = MockService(CustomItemDataSourceBuilderService);
//     spyOnAllFunctions(customItemDataSourceBuilderService);

//     TestBed.configureTestingModule({
//       imports: [TranslocoTestingModule, HttpClientTestingModule],
//       providers: [
//         TakeoffCustomItemsEffects,
//         provideMockActions(() => actions$),
//         provideMockStore(),
//         { provide: CustomItemDataSourceBuilderService, useValue: customItemDataSourceBuilderService },
//       ],
//     });
//   });

//   it('should be created', () => {
//     const effect = TestBed.inject(TakeoffCustomItemsEffects);
//     expect(effect).toBeTruthy();
//   });

// });
