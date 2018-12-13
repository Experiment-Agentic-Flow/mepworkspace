import { DrawingsPage } from '../pages/drawings.page';
import { logInIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/navigation-helper.util';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';

describe('Search drawings tests', ()=>{
    const drawingsPage = new DrawingsPage();    

    beforeAll(()=>{              
        logInIfUserIsNotAlreadyLoggedIn();
        createNewEstimate('Search drawings tests');
        drawingsPage.uploadMultipleFiles(5,'E3.05 Roof Level Lighting Plan.pdf','E3.01 Level 1 Lighting Plan.pdf','E3.1 - Trimble WCO.pdf','E3.02 Level 2 Lighting Plan.pdf','E3.03 Level 3 Lighting Plan.pdf');
    })

    afterAll(() => {
        deleteEstimates('Search drawings tests');
    });

    it('ensure that real time filter is applied', ()=> {
        drawingsPage.enterTextInSearchBox('NO','E3');
        expect(drawingsPage.getDisplayedDrawingsNumber()).toEqual(5);    
        expect(drawingsPage.getAllDrawingNames()).toContain('E3.1 - Trimble WCO');   
        expect(drawingsPage.getAllDrawingNames()).toContain('E3.01 Level 1 Lighting Plan');
        expect(drawingsPage.getAllDrawingNames()).toContain('E3.02 Level 2 Lighting Plan');
        expect(drawingsPage.getAllDrawingNames()).toContain('E3.03 Level 3 Lighting Plan');        
    });

    it('ensure that correct drawings are displayed in the list', ()=> {
        drawingsPage.enterTextInSearchBox('YES','E3.0');
        expect(drawingsPage.getDisplayedDrawingsNumber()).toEqual(4); 
        expect(drawingsPage.getDisplayedDrawingNames()).toContain('E3.01 Level 1 Lighting Plan');
        expect(drawingsPage.getDisplayedDrawingNames()).toContain('E3.02 Level 2 Lighting Plan');
        expect(drawingsPage.getDisplayedDrawingNames()).toContain('E3.03 Level 3 Lighting Plan');
        expect(drawingsPage.getDisplayedDrawingNames()).toContain('E3.05 Roof Level Lighting Plan');  
    });
})