import { EventEmitter } from "@angular/core";
import { TwineException } from "@hcworkspace/ecui/utils-common";
import { ChangeMethod } from "./change-method";
import { ChangeType } from "./change-type";

// These ChangeTypes are internal only to the UndoRedo feature.  
// At the moment we don't really use these, relying on instanceof rather 
// than checking the values.  But that may change...
// export enum UndoRedoBlockType {
//   Block = 100, 
//   StartBlock = 101,
//   EndBlock = 102
// }

export class UndoRedoEvent  {
  blockOp: boolean; // not really needed, but useful for UTs
  changes: UndoableChange[]; // an change could actually be a block of changes, a normal change just has one entry in the array
  uiContext: any;
  constructor(changes?: UndoableChange[], uiContext?: any) {
    this.blockOp = false;
    this.changes = changes ?? [];
    this.uiContext = uiContext;
  }  
}

export class UndoRedoStackEntry  {
  //blockType: UndoRedoBlockType;
  change: UndoableChange;
  uiContext: any;
  constructor(change: UndoableChange, uiContext?: any) {
    this.change = change;
    this.uiContext = uiContext;
  }  
}

// this is not exported, it internal to the UndoRedoStack
class UndoRedoStartBlockStackEntry extends UndoRedoStackEntry {
  level: number;
  constructor (level: number, uiContext: any, changeType: ChangeType, changeMethod: ChangeMethod) {
      super({typeIdOfRecord: "", idOfRow:"", idOfRecord:"", changeType: changeType, changeMethod: changeMethod}, uiContext);
      this.level = level;
      //this.blockType = UndoRedoBlockType.StartBlock;
  }
}

// this is not exported, it internal to the UndoRedoStack
class UndoRedoEndBlockStackEntry extends UndoRedoStackEntry {
    level: number;
    constructor (level: number) {
      super(undefined, undefined);
        this.level = level;
    }
}

// export class UndoableChangeBlock implements UndoableChange {
//     changeType: ChangeType | UndoRedoExtraChangeTypes;
//     changeMethod: ChangeMethod;
//     entries: UndoableChange[] = [];
//     constructor() {
//       this.changeType = UndoRedoExtraChangeTypes.Block;
//     }  
// }


// NOTE: the rest of these are interfaces, not classes!
// TODO: Delete them to avoid more names since TrackableChangeXXX do the same job
export interface UndoableChange {
    idOfRow: string;
    idOfRecord: string;
    typeIdOfRecord: string;
    changeType: ChangeType;
    changeMethod: ChangeMethod;
}

export interface UndoableChangeField extends UndoableChange {
    baseChangeFieldName: string;
    fromValues: {[fieldName: string]: any};
    toValues: {[fieldName: string]: any};
}

export interface UndoableChangeAddRecord extends UndoableChange {
    addedRecord: {id: string};
}

export interface UndoableChangeDeleteRecord extends UndoableChange {
    deletedRecord: {id: string};
}

// This is a basic undo/redo.
// It also supports blocks of changes, so that a group of changes can be undone with a single Undo command.   For example, a user fillsdown
// 10 cells.  A single Undo should undo all 10 cell changes.  A subsequent Redo should reda all 10 cell changes.
// Code that writes to this stack must guarantee matching startBlock() and endBlock().  Start and End can be nested. Use try/finally to be sure you don't corrup the stack.
// When requesting next undo or redo data, you will get returned a UndoableChangeBlock if the stack contains a block of entries.  So you don't have to worry
// about how blocks work      

export class UndoRedoStack {
    private stack: UndoRedoStackEntry[];
    private index: number;
    private blockLevel: number;
    
    // For anyonewho might be interested
    // Commented out since others like EVRM will do the same job
    //public changeAdded = new EventEmitter<UndoableChange>();

    // Toolbar buttons can listed to this
    activeEntryChanged = new EventEmitter();

    // For TPI undo/redo since ngOnChanges isn't called sometime
    entryUndone = new EventEmitter<{id: string, fieldName: string, method: string}>()
    
    get indexForTest(): number { return this.index };

    constructor() {
        this.stack = [];
        this.index = 0; // this is the index of the next entry to add
        this.blockLevel = 0;
    }

    public clear(): void {
      this.stack = [];
      this.index = 0;
      this.blockLevel = 0;
      this.activeEntryChanged.emit();
    }

    get canUndo(): boolean {
        return this.index > 0;
    }

    get canRedo(): boolean {
        return this.index < this.stack.length;
    }

    // TODO: LOC
    get nextUndoActionToolTip(): string {
      /*
      if (this.canUndo) {
        let urse = this.stack[this.index-1];
        if (urse instanceof UndoRedoEndBlockStackEntry)
            return urse.change && urse.change.changeMethod ? urse.change.changeMethod.toString() : "";  
        if (urse instanceof UndoRedoStackEntry)
            return urse.change && urse.change.changeMethod ? urse.change.changeMethod.toString() : "";  
      }
      */
      return "";
    }

    // TODO: LOC
    get nextRedoActionToolTip(): string {
      /*
      if (this.canRedo) {
        let urse = this.stack[this.index];
        if (urse instanceof UndoRedoStartBlockStackEntry)
            return urse.change && urse.change.changeMethod ? urse.change.changeMethod.toString() : "";  
        if (urse instanceof UndoRedoStackEntry)
          return urse.change && urse.change.changeMethod ? urse.change.changeMethod.toString() : "";
      }
      */
      return "";
    }

     public undo(): UndoRedoEvent {
        let ure: UndoRedoEvent;
        try {
          let urse: UndoRedoStackEntry;
          if (this.index > 0) {
              --this.index;
              urse = this.stack[this.index];
          }

          if (urse instanceof UndoRedoEndBlockStackEntry) { 
              ure = this.loadUndoBlock(urse);
          } else {
              ure = new UndoRedoEvent([urse.change], urse.uiContext);
          }
          
          this.activeEntryChanged.emit();
        } catch (ex) {
            ure = new UndoRedoEvent();
            TwineException.logException(ex, true);
        }

        return ure;
    }

    public redo(): UndoRedoEvent {
        let ure: UndoRedoEvent;
        try {
            let urse: UndoRedoStackEntry;
            if (this.index < this.stack.length) {
                urse = this.stack[this.index];
                ++this.index;
            }

            if (urse instanceof UndoRedoStartBlockStackEntry) {
                ure = this.loadRedoBlock(urse);
            } else {
                ure = new UndoRedoEvent([urse.change], urse.uiContext);
            }

            this.activeEntryChanged.emit();
        } catch (ex) {
            ure = new UndoRedoEvent();
            TwineException.logException(ex, true);
        }          
        
        return ure;
    }

    public addChange(uc: UndoableChange, uiContext: any): void {
        try {
            // if the user does one or more undos, then makes an edit, and then tries
            // do redo, they will not be able to.  Edits made while the stack pointer is 
            // not at the end will clip off those later entries in the stack.
            // This is just how undo/redo works in all programs.
            if (this.index < this.stack.length) {
                this.stack = this.stack.slice(0, this.index);
            }

            const urse = new UndoRedoStackEntry(uc, uiContext);
            //this.stack[this.index] = uc;
            this.stack.push(urse);
            ++this.index;

            if (!(uc instanceof UndoRedoStartBlockStackEntry || uc instanceof UndoRedoEndBlockStackEntry)) {
                //this.changeAdded.emit(uc);
                this.activeEntryChanged.emit();
            }
        } catch (ex) {
            TwineException.logException(ex, true);
        }          
    }

    // this scans through the stack, combining the block into an array of entries
    private loadUndoBlock(urseEndBlock: UndoRedoEndBlockStackEntry): UndoRedoEvent {
        const level = urseEndBlock.level;
        const ure = new UndoRedoEvent();
        let urse: UndoRedoStackEntry;
        let uiContext;

        ure.blockOp = true;

        // read the whole block of changes and return to user a single UndoableChangeBlock.
        // Rich 9/16/2022 There is an infinite loop here.
        // Note that urse is being used here before it is initialized. What should be the fix?
        //while (! (urse instanceof UndoRedoStartBlockStackEntry && urse.level == level))  {
        while (this.index > 0 && ! (urse instanceof UndoRedoStartBlockStackEntry && urse.level == level))  {
            if (this.index > 0) {
                --this.index;
                urse = this.stack[this.index];
                
                if (urse.uiContext)  // the context is usually on the startBlock, but if not we will use the last context found
                    uiContext = urse.uiContext;

                if ( ! (urse instanceof UndoRedoStartBlockStackEntry || urse instanceof UndoRedoEndBlockStackEntry)) {
                    ure.changes.push(urse.change);
                }
            }
        }

        ure.uiContext = uiContext;  
  
        // in only one entry in the block, return just that single entry rather than a block
        return ure;
    }

    // this scans through the stack, combining the block into an array of entries
    private loadRedoBlock(ucStartBlock: UndoRedoStartBlockStackEntry): UndoRedoEvent {
        const level = ucStartBlock.level;
        const ure = new UndoRedoEvent();
        let urse: UndoRedoStackEntry;
        let uiContext = ucStartBlock.uiContext;

        ure.blockOp = true;

        // read the whole block of changes and return to user a single UndoableChangeBlock.
        while ( ! (urse instanceof UndoRedoEndBlockStackEntry && urse.level == level))  {
            if (this.index < this.stack.length) {
                urse = this.stack[this.index];
                ++this.index;

                if ( ! uiContext)  // the context is usually on the startBlock, but if not we will use the last context found
                    uiContext = urse.uiContext;

                if ( ! (urse instanceof UndoRedoStartBlockStackEntry || urse instanceof UndoRedoEndBlockStackEntry)) {
                  ure.changes.push(urse.change);
                }
            }
        }
        
        ure.uiContext = uiContext;
  
        return ure;
    }

    public startBlock(uiContext: any, changeType: ChangeType, changeMethod: ChangeMethod): void {
        const level = this.blockLevel++;
        const urse = new UndoRedoStartBlockStackEntry(level, uiContext, changeType, changeMethod);
        this.stack.push(urse);
        ++this.index;
    }
    
    public endBlock(): void {
        const level = --this.blockLevel;

        const urseStart = this.stack[this.index-1];
        if (urseStart instanceof UndoRedoStartBlockStackEntry && urseStart.level == level) {
          //we have a start followed immediately by an end, don't push the end and instead pop the start 
          this.stack.pop();
          --this.index;
          return;
        }

        const urse = new UndoRedoEndBlockStackEntry(level);
        this.stack.push(urse);
        ++this.index;
    }
}
