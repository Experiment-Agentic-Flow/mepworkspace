// import { TestBed } from '@angular/core/testing';
// import { HttpClientTestingModule } from '@angular/common/http/testing';
// import { provideMockActions } from '@ngrx/effects/testing';
// import { provideMockStore } from '@ngrx/store/testing';
// import { hot } from '@nrwl/angular/testing';

// import { HangersPrepareEffects } from './hangers-prepare.effects';
// import { HangersInitializeEffects } from './hangers-initialize.effects';
// import * as prepareActions from './hangers-prepare.actions';
// import * as initActions from './hangers-initialize.actions';
// import { Observable, of } from 'rxjs';
// import { EffectsModule } from '@ngrx/effects';
// import { RouterTestingModule } from '@angular/router/testing';
// import { HangersConfigServiceProvider } from '../services/hangers-config-service-provider';
// import { HangersConfigService } from '../services/hangers-config.service';
// import { HttpClient, HttpHandler } from '@angular/common/http';

// class HangersConfigServiceMock extends HangersConfigServiceProvider {
//     public getParamsFromUrl(key: string) {}
//     public loadConfig() {}
//     public loadDefaultConfig() {}
//     public getDefaultUrl(): Observable<string> {
//       throw new Error();
//     }
// }

// describe('HangersPrepareEffects', () => {
//     let actions$: Observable<any>;

//     const initialState = {
//         HangersState: {
//             accessToken: '',
//             sessionId: '',
//             calculationKey: '',
//             progressStatus: '',
//             prepareStatus: '',
//             issues: [],
//             platformURL: '',
//             hangersOptions: {
//               TableName: '',
//               EqualDistances: false,
//               DistanceFromFitting: 0.0
//             },
//             hangersOptionsLoaded: false
//         }
//     }

//     beforeEach(() => {
//         jasmine.clock().uninstall();
//         jasmine.clock().install();
//         TestBed.configureTestingModule({
//           imports: [ EffectsModule.forRoot([]), HttpClientTestingModule, RouterTestingModule], //StoreModule.forRoot({}),
//           providers: [            
//             HangersConfigService,
//             { provide: HangersConfigServiceProvider, useClass: HangersConfigServiceMock },
//             HangersInitializeEffects,
//             HangersPrepareEffects,
//             provideMockStore({ initialState }),
//             provideMockActions(() => actions$),
//             HttpHandler,
//             HttpClient,           
//           ]
//         });
//       });

//     // afterEach(() => {
//     //     TestBed.resetTestingModule();
//     // });

    


// });

