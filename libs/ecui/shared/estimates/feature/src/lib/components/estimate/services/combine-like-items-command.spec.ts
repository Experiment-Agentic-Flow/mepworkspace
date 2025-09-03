import { TestBed } from '@angular/core/testing';
import { CombineLikeItemsCommand } from './combine-like-items-command';
import { CommandState, UserAppSettingManager, ViewState } from '@hcworkspace/ecui/ui-common';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { of } from 'rxjs';

describe(CombineLikeItemsCommand.name, () => {
    let subject: CombineLikeItemsCommand;
    let viewState = new ViewState();
    let translation: TranslocoService;
    let userAppSettingManager: UserAppSettingManager;

    const userAppSettingManagerStub = <any>{
      getSettingByKeys(key1, key2) {
        return of(false);
      },

      setSettingByKeys(value, key1, key2) {},
    };

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
              TranslocoTestingModule.forRoot({
                langs: { en: {} },
                translocoConfig: {
                  availableLangs: ['en'],
                   defaultLang: 'en',
                }
              }),
              TranslocoLocaleModule
            ],
            providers: [
              { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
            ] 
        }).compileComponents();
      });

    beforeEach(() => {
      translation = TestBed.inject(TranslocoService);
      userAppSettingManager = TestBed.inject(UserAppSettingManager);
      
      subject = new CombineLikeItemsCommand(viewState, userAppSettingManager);
    });    

    it ("should query and execute", () => {
    });    
});
