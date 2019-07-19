import {browser,by,element,$,$$, protractor, Ptor} from 'protractor/built'; 




export class AnnotationHelper {



    endRunButton = element(by.id('btnEndRun'));
    annotationCanvas = element(by.id('canvasContainer'));


    public clickAndDragMouseFromOneLocationToAnother(xStart, xEnd, yStart, yEnd): any {        

        // first move the mouse to the start = mouseMove
        // then click down on the mouse = mouseDown
        // then move the mouse to the end location = mouseMove
        // then release the mouse button = mouseUp
        browser.actions()
            .mouseMove(this.annotationCanvas, {
                x: xStart,
                y: yStart
            })
            .mouseDown(protractor.Button.LEFT)
            .mouseMove(this.annotationCanvas, {
                x: xEnd,
                y: yEnd
            })
            .mouseUp(protractor.Button.LEFT)
            .perform();

    };

    public moveMouseToXYCoordsClick(xCoords: Array < number > , yCoords: Array < number > ): void {
        
        for (let i = 0; i < xCoords.length; i++) {

            browser.actions()
                .mouseMove(this.annotationCanvas, {
                    x: xCoords[i],
                    y: yCoords[i]
                })
                .click()
                .perform();

        };

    };

    public endRun(): void {

        browser.actions()
            .sendKeys(protractor.Key.ENTER)
            .perform();

    };

    public rightClick(): any {

        browser.actions()       
            .click(protractor.Button.RIGHT)       
            .perform();

    };

    public clickEndRunButton(): any {

        this.endRunButton.click();

    };

    public moveMouseToXYCoordsLeftClick(xCoords: Array < number > , yCoords: Array < number > ): void {

        
        for (let i = 0; i < xCoords.length; i++) {

            browser.actions()
                .mouseMove(this.annotationCanvas, {
                    x: xCoords[i],
                    y: yCoords[i]
                })
                .click(protractor.Button.LEFT)
                .perform();

        };

    };

    public moveMouseToXYCoordRightClick(): any {

        // NOTE: these are the same x and y coordinates as used to create the line annotation
        // X end coordinates for the line that was drawn
        let xEnd = 500;
       
        // Y end coordinates for the line that was drawn       
        let yEnd = 150;
       
        
       browser.actions()
            .mouseMove(this.annotationCanvas, {
                x: xEnd,
                y: yEnd
                })
            .click(protractor.Button.RIGHT)
            .perform();

    };

    public moveMouseToSpecificXYCoordRightClick(xCoord, yCoord): void {
        
        browser.actions()
            .mouseMove(this.annotationCanvas, {
                x: xCoord,
                y: yCoord
            })
        .click(protractor.Button.RIGHT)
        .perform();       

    };

    public moveMouseToStartPositionClickMoveToEndPositionClick(xStart, xEnd, yStart, yEnd): any {
        
        // move mouse to start position
        // click to set the start position
        // move the mouse to the end position
        // click to set the end
        browser.actions()
                .mouseMove(this.annotationCanvas, {
                    x: xStart,
                    y: yStart
                })
                .click(protractor.Button.LEFT)
                .mouseMove(this.annotationCanvas, {
                    x: xEnd,
                    y: yEnd
                })
                .click(protractor.Button.LEFT)
                .perform();

    };

    public moveMouseToStartPositionClickAddNote(xPosition, yPosition, note): any {

        // this places the note on the canvas
         browser.actions()
        .mouseMove(this.annotationCanvas, {
            x: xPosition,
            y: yPosition
        })
        .click(protractor.Button.LEFT)       
        .perform();
 
        // need slight delay so it will not out run itself
        browser.sleep(100);
 
        // need to double click in the note to add text later 
        browser.actions()
         .doubleClick(protractor.Button.LEFT)
         .perform();
 
         // need slight delay so it will not out run itself
         browser.sleep(100);
 
         // click and add the note text
         browser.actions()
         .click(protractor.Button.LEFT)
         .sendKeys(note)
         .perform();
 
         // need slight delay so it will not out run itself
         browser.sleep(100);
 
         // additional click on the canvas so the text will be saved in the note
         browser.actions()
        .mouseMove(this.annotationCanvas, {
            x: xPosition,
            y: yPosition + 200
        })
        .click(protractor.Button.LEFT)       
        .perform();
         
     };

     public moveMouse(element): any {

        browser.actions()
            .mouseMove(element)
            .perform();

     };

     public moveMouseClick(element): any {

        browser.actions()
            .mouseMove(element)
            .click()
            .perform();

     };

    public mouseMoveToXYCoordClick(xCoord, yCoord): any {
        
        browser.actions()
        .mouseMove(this.annotationCanvas, {
            x: xCoord,
            y: yCoord
        })
        .click()
        .perform();

    };

    public mouseMoveToXYCoord(xCoord, yCoord): any {

        browser.actions()
        .mouseMove(this.annotationCanvas, {
            x: xCoord,
            y: yCoord
        })
        .perform();

    };
    
    public moveMouseToXYCoordLeftClick(xCoord, yCoord): any {
        
        browser.actions()
        .mouseMove(this.annotationCanvas, {
            x: xCoord,
            y: yCoord
        })
        .click(protractor.Button.LEFT)
        .perform();

    };

    public deleteAnnotationWithShiftDelete(x : number, y : number): void {

        browser.actions()
            .mouseMove(this.annotationCanvas, {
                x: x,
                y: y
            })
            .click()
            .keyDown(protractor.Key.SHIFT)
            .sendKeys(protractor.Key.DELETE)
            .perform();

        browser.actions()
            .keyUp(protractor.Key.SHIFT)
            .perform();

    };

    public deleteAnnotationWithDeleteKey(x : number, y : number): void {
       
        browser.actions()
            .mouseMove(this.annotationCanvas, {
                x: x,
                y: y
            })
            .click()
            .sendKeys(protractor.Key.DELETE)
            .perform();

    };

    public clickAndDragMouseFromOneLocationToAnotherSearchCanvas(xStart, xEnd, yStart, yEnd, area1, area2): any {

        // first move the mouse to the start = mouseMove
        // then click down on the mouse = mouseDown
        // then move the mouse to the end location = mouseMove
        // then release the mouse button = mouseUp
        browser.actions()
        .mouseMove(area1, {
            x: xStart,
            y: yStart
        })
        .mouseDown(protractor.Button.LEFT)
        .mouseMove(area2, {
            x: xEnd,
            y: yEnd
        })
        .mouseUp(protractor.Button.LEFT)
        .perform();

    };

    public holdDownShiftKey(): any {

        browser.actions()
            .sendKeys(protractor.Key.SHIFT)
            .perform();
            
    };

    public holdDownShiftKeyClick(xCoord, yCoord): any {

        browser.actions()
            .sendKeys(protractor.Key.SHIFT)
            .mouseMove(this.annotationCanvas, {
                x: xCoord,
                y: yCoord
            })
            .click()
            .perform();
    };

    public pressSpacebar(): any {

        browser.actions()
            .sendKeys(protractor.Key.SPACE)
            .perform();
            
    };

    public pressSpacebarClick(xCoord, yCoord): any {

        browser.actions()
            .sendKeys(protractor.Key.SPACE)
            .mouseMove(this.annotationCanvas, {
                x: xCoord,
                y: yCoord
            })
            .click()
            .perform();
            
    };

    public keyDownAltMoveMouseXYCoordClickKeyUpAlt(xCoord, yCoord): any {

        browser.actions()
            .keyDown(protractor.Key.ALT)
            .mouseMove(this.annotationCanvas, {
                x: xCoord,
                y: yCoord
            })
            .click()
            .keyUp(protractor.Key.ALT)
            .perform();
            
    };

    public refreshScreen(): any {

        browser.refresh();

    };

}; // end AnnotationHelper