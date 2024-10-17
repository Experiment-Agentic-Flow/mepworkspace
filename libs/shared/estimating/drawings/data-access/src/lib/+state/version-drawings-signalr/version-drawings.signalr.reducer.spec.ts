import { versionDrawingsCreateSignalRHub, versionDrawingsSignalrConnected, versionDrawingsSignalrDisconnected, versionDrawingsSignalrHubUnstarted, versionDrawingsSignalrReconnecting } from "./version-drawings-signalr.actions";
import { initialVersionDrawingsSignalRState, versionDrawingsSignalRReducer } from "./version-drawings-signalr.reducer";


describe('VersionDrawingsSignalRState', () => {
  describe('versionDrawingsCreateSignalRHub', () => {
    it(`should update the hubStatuses`, () => {
      const state = {
        ...initialVersionDrawingsSignalRState,
      };

      state.hubStatuses = [
        { hubName: 'hub_123', url: 'url_123', state: 'unstarted'},
      ];
      
      const action = versionDrawingsCreateSignalRHub({ hubName: 'hub_567', url: 'url_567' });
      const result = versionDrawingsSignalRReducer(state, action);

      expect(result).toBeDefined();
      expect(result.hubStatuses).toEqual([
        { hubName: 'hub_123', url: 'url_123', state: 'unstarted' },
        { hubName: 'hub_567', url: 'url_567', state: 'unstarted' }
      ]);
    });
  });

  describe('versionDrawingsSignalrHubUnstarted', () => {
    it(`should update the status of the specified hub to unstarted`, () => {
      const state = {
        ...initialVersionDrawingsSignalRState,
      };

      state.hubStatuses = [
        { hubName: 'hub_123', url: 'url_123', state: 'connected'},
        { hubName: 'hub_567', url: 'url_567' , state: 'connected'}
      ];
      
      const action = versionDrawingsSignalrHubUnstarted({ hubName: 'hub_567', url: 'url_567' });
      const result = versionDrawingsSignalRReducer(state, action);

      expect(result).toBeDefined();
      expect(result.hubStatuses).toEqual([
        { hubName: 'hub_123', url: 'url_123', state: 'connected'},
        { hubName: 'hub_567', url: 'url_567', state: 'unstarted'}
      ]);
    });

    it(`should not update the status if the specified hubname is not found`, () => {
      const state = {
        ...initialVersionDrawingsSignalRState,
      };

      state.hubStatuses = [
        { hubName: 'hub_123', url: 'url_123', state: 'connected'},
        { hubName: 'hub_567', url: 'url_567' , state: 'connected'}
      ];
      
      const action = versionDrawingsSignalrHubUnstarted({ hubName: 'hub_91011', url: 'url_567' });
      const result = versionDrawingsSignalRReducer(state, action);

      expect(result).toBeDefined();
      expect(result.hubStatuses).toEqual([
        { hubName: 'hub_123', url: 'url_123', state: 'connected'},
        { hubName: 'hub_567', url: 'url_567', state: 'connected'}        
      ]);
    });

    it(`should not update the status if the specified url is not found`, () => {
      const state = {
        ...initialVersionDrawingsSignalRState,
      };

      state.hubStatuses = [
        { hubName: 'hub_123', url: 'url_123', state: 'connected'},
        { hubName: 'hub_567', url: 'url_567', state: 'connected'}        
      ];
      
      const action = versionDrawingsSignalrHubUnstarted({ hubName:  'hub_567', url: 'url_8900' });
      const result = versionDrawingsSignalRReducer(state, action);

      expect(result).toBeDefined();
      expect(result.hubStatuses).toEqual([
        { hubName: 'hub_123', url: 'url_123', state: 'connected'},
        { hubName: 'hub_567', url: 'url_567', state: 'connected'}        
      ]);
    });
  });

  describe('versionDrawingsSignalrConnected', () => {
    it(`should update the status of the specified hub to connected`, () => {
      const state = {
        ...initialVersionDrawingsSignalRState,
      };

      state.hubStatuses = [
        { hubName: 'hub_123', url: 'url_123', state: 'disconnected'},
        { hubName: 'hub_567', url: 'url_567', state: 'unstarted'}
      ];
      
      const action = versionDrawingsSignalrConnected({ hubName: 'hub_567', url: 'url_567', connectionId: 'connectionId_567' });
      const result = versionDrawingsSignalRReducer(state, action);

      expect(result).toBeDefined();
      expect(result.hubStatuses).toEqual([
        { hubName: 'hub_123', url: 'url_123', state: 'disconnected'},
        { hubName: 'hub_567', url: 'url_567', state: 'connected'}
      ]);
    });

    it(`should not update the status if the specified hubName is not found`, () => {
      const state = {
        ...initialVersionDrawingsSignalRState,
      };

      state.hubStatuses = [
        { hubName: 'hub_123', url: 'url_123', state: 'disconnected'},
        { hubName: 'hub_567', url: 'url_567', state: 'unstarted'}
      ];
      
      const action = versionDrawingsSignalrConnected({ hubName: 'hub_10910', url: 'url_567', connectionId: 'connectionId_567' });
      const result = versionDrawingsSignalRReducer(state, action);

      expect(result).toBeDefined();
      expect(result.hubStatuses).toEqual([
        { hubName: 'hub_123', url: 'url_123', state: 'disconnected'},
        { hubName: 'hub_567', url: 'url_567', state: 'unstarted'}
      ]);
    });

    it(`should not update the status if the specified url is not found`, () => {
      const state = {
        ...initialVersionDrawingsSignalRState,
      };

      state.hubStatuses = [
        { hubName: 'hub_123', url: 'url_123', state: 'disconnected'},
        { hubName: 'hub_567', url: 'url_567', state: 'unstarted'}
      ];
      
      const action = versionDrawingsSignalrConnected({ hubName: 'hub_567', url: 'url_91011', connectionId: 'connectionId_567' });
      const result = versionDrawingsSignalRReducer(state, action);

      expect(result).toBeDefined();
      expect(result.hubStatuses).toEqual([
        { hubName: 'hub_123', url: 'url_123', state: 'disconnected'},
        { hubName: 'hub_567', url: 'url_567', state: 'unstarted'}
      ]);
    });
  });

  describe('versionDrawingsSignalrReconnecting', () => {
    it(`should update the status of the specified hub to reconnecting`, () => {
      const state = {
        ...initialVersionDrawingsSignalRState,
      };

      state.hubStatuses = [
        { hubName: 'hub_123', url: 'url_123', state: 'disconnected'},
        { hubName: 'hub_567', url: 'url_567', state: 'unstarted'}
      ];
      
      const action = versionDrawingsSignalrReconnecting({ hubName: 'hub_567', url: 'url_567' });
      const result = versionDrawingsSignalRReducer(state, action);

      expect(result).toBeDefined();
      expect(result.hubStatuses).toEqual([
        { hubName: 'hub_123', url: 'url_123', state: 'disconnected'},
        { hubName: 'hub_567', url: 'url_567', state: 'reconnecting'}
      ]);
    });

    it(`should not update the status if the specified hubName is not found`, () => {
      const state = {
        ...initialVersionDrawingsSignalRState,
      };

      state.hubStatuses = [
        { hubName: 'hub_123', url: 'url_123', state: 'disconnected'},
        { hubName: 'hub_567', url: 'url_567', state: 'unstarted'}
      ];
      
      const action = versionDrawingsSignalrReconnecting({ hubName: 'hub_10911', url: 'url_567' });
      const result = versionDrawingsSignalRReducer(state, action);

      expect(result).toBeDefined();
      expect(result.hubStatuses).toEqual([
        { hubName: 'hub_123', url: 'url_123', state: 'disconnected'},
        { hubName: 'hub_567', url: 'url_567', state: 'unstarted'}
      ]);
    });

    it(`should not update the status if the specified url is not found`, () => {
      const state = {
        ...initialVersionDrawingsSignalRState,
      };

      state.hubStatuses = [
        { hubName: 'hub_123', url: 'url_123', state: 'disconnected'},
        { hubName: 'hub_567', url: 'url_567', state: 'unstarted'}
      ];
      
      const action = versionDrawingsSignalrReconnecting({ hubName: 'hub_567', url: 'url_10911' });
      const result = versionDrawingsSignalRReducer(state, action);

      expect(result).toBeDefined();
      expect(result.hubStatuses).toEqual([
        { hubName: 'hub_123', url: 'url_123', state: 'disconnected'},
        { hubName: 'hub_567', url: 'url_567', state: 'unstarted'}
      ]);
    });
  });

  describe('versionDrawingsSignalrDisconnected', () => {
    it(`should update the status of the specified hub to disconnected`, () => {
      const state = {
        ...initialVersionDrawingsSignalRState,
      };

      state.hubStatuses = [
        { hubName: 'hub_123', url: 'url_123', state: 'unstarted'},
        { hubName: 'hub_567', url: 'url_567', state: 'unstarted'}
      ];
      
      const action = versionDrawingsSignalrDisconnected({ hubName: 'hub_567', url: 'url_567' });
      const result = versionDrawingsSignalRReducer(state, action);

      expect(result).toBeDefined();
      expect(result.hubStatuses).toEqual([
        { hubName: 'hub_123', url: 'url_123', state: 'unstarted'},
        { hubName: 'hub_567', url: 'url_567', state: 'disconnected'}
      ]);
    });

    it(`should not update the status if the specified hubName is not found`, () => {
      const state = {
        ...initialVersionDrawingsSignalRState,
      };

      state.hubStatuses = [
        { hubName: 'hub_123', url: 'url_123', state: 'unstarted'},
        { hubName: 'hub_567', url: 'url_567', state: 'unstarted'}
      ];
      
      const action = versionDrawingsSignalrDisconnected({ hubName: 'hub_101112', url: 'url_567' });
      const result = versionDrawingsSignalRReducer(state, action);

      expect(result).toBeDefined();
      expect(result.hubStatuses).toEqual([
        { hubName: 'hub_123', url: 'url_123', state: 'unstarted'},
        { hubName: 'hub_567', url: 'url_567', state: 'unstarted'}
      ]);
    });

    it(`should not update the status if the specified url is not found`, () => {
      const state = {
        ...initialVersionDrawingsSignalRState,
      };

      state.hubStatuses = [
        { hubName: 'hub_123', url: 'url_123', state: 'unstarted'},
        { hubName: 'hub_567', url: 'url_567', state: 'unstarted'}
      ];
      
      const action = versionDrawingsSignalrDisconnected({ hubName: 'hub_567', url: 'url_10111' });
      const result = versionDrawingsSignalRReducer(state, action);

      expect(result).toBeDefined();
      expect(result.hubStatuses).toEqual([
        { hubName: 'hub_123', url: 'url_123', state: 'unstarted'},
        { hubName: 'hub_567', url: 'url_567', state: 'unstarted'}
      ]);
    });
  });

});
