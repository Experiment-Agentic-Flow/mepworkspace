import { TakeoffLoaded, UnloadTakeoff, AddTakeoffCanvasCommand, ClearTakeoffCanvasCommand } from './takeoff.actions';
import {
  TakeoffState,
  initialTakeoffState,
  takeoffReducer
} from './takeoff.reducer';
import { CanvasCommand, COMMAND, TOOL_TYPE, TOOL_CATEGORY } from '../../takeoff/models/canvasCommand';

fdescribe('Takeoff Reducer', () => {
  const getTakeoffId = it => it['id'];
  let createTakeoff;

  beforeEach(() => {
    createTakeoff = (id: string, name = ''): TakeoffState => ({
      list: null,
      loaded: false
    });
  });

  describe('valid Takeoff actions ', () => {
    it('should return set the list of known Takeoff', () => {
      const takeoffs = [
        createTakeoff('PRODUCT-AAA'),
        createTakeoff('PRODUCT-zzz')
      ];
      const action = new TakeoffLoaded(takeoffs);
      const result: TakeoffState = takeoffReducer(initialTakeoffState, action);
      const selId: string = getTakeoffId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
    });

    it('should clear takeoff state if UnloadTakeoff action is executed', ()=>{
      const action = new UnloadTakeoff();
      const result: TakeoffState = takeoffReducer(initialTakeoffState, action);
      expect(result.loaded).toBe(false);
      expect(result.list.length).toBe(0);
    })

    it('should add a new takeoff command if addTakeoffCanvasCommand action is executed.', ()=>{
      const newCommand: CanvasCommand = {
        id:'1', command:COMMAND.changeTool,
        type: TOOL_TYPE.annotation,
        category: TOOL_CATEGORY.annotations};
      const action = new AddTakeoffCanvasCommand(newCommand);
      const result: TakeoffState = takeoffReducer(initialTakeoffState, action);

      expect(result.canvasCommands.length).toBe(1);
      expect(result.activeCommand.id).toBe('1');
    })

    it('should remove a takeoff command if clearTakeoffCanvasCommand action is executed', ()=>{
      const newCommand: CanvasCommand = {
        id:'1', command:COMMAND.changeTool,
        type: TOOL_TYPE.annotation,
        category: TOOL_CATEGORY.annotations};
      const action = new AddTakeoffCanvasCommand(newCommand);
      const result: TakeoffState = takeoffReducer(initialTakeoffState, action);

      expect(result.canvasCommands.length).toBe(1);
      expect(result.activeCommand.id).toBe('1');

      const removeAction = new ClearTakeoffCanvasCommand('1');
      const newState: TakeoffState = takeoffReducer(result, removeAction);
      expect(newState.canvasCommands.length).toBe(0);
      expect(newState.activeCommand).toBe(undefined);

    })

  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = takeoffReducer(initialTakeoffState, action);

      expect(result).toBe(initialTakeoffState);
    });
  });
});
