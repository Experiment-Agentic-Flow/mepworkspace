/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AboutDialogFacade } from './about-dialog-facade';
import { TestBed } from '@angular/core/testing';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { of } from 'rxjs';
import { GlobalConstants } from '../../constants/global-constants';

describe('AboutDialogFacade', () => {
    let facade: AboutDialogFacade;
    let messageHandler: DotNetRequestMessageService;
    messageHandler = {} as DotNetRequestMessageService;
    messageHandler.sendRequestAsync = jest.fn().mockReturnValue(of('response'));
  
    beforeEach(() => {
      TestBed.configureTestingModule({
        imports: [],
        providers: [
          AboutDialogFacade,
          {
            provide: DotNetRequestMessageService,
            useValue: messageHandler,
          },
        ],
      });
      facade = new AboutDialogFacade(messageHandler);
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  it('should request to close window', () => {
    const selectSpy = jest.spyOn(messageHandler, 'sendRequestAsync');
    facade.closeWindow();
    expect(selectSpy).toHaveBeenCalled();
  });

  it('should request to get the user data', () => {
    const requestName = 'test';
    const selectSpy = jest.spyOn(messageHandler, 'sendRequestAsync');
    facade.getUserData(requestName);
    expect(selectSpy).toHaveBeenCalled();
  });

  it('should send a request to open the specified URL', () => {
    const url = 'https://example.com';
    const sendRequestSpy = jest.spyOn(messageHandler, 'sendRequestAsync');
    facade.openUrl(url);
    expect(sendRequestSpy).toHaveBeenCalledWith(GlobalConstants.OpenUrl, [url]);
  });  
});
