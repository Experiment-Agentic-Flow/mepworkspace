import { DrawingsPage } from '../pages/drawings.page';
import { logInIfUserIsNotAlreadyLoggedIn } from '../utils/navigation-helper.util';
import { createNewEstimate, deleteEstimates } from '../utils/create-view-delete-estimates-helper.util';


describe('Edit drawing tests', ()=>{
    const drawingsPage = new DrawingsPage(); 

    beforeAll(()=>{              
        logInIfUserIsNotAlreadyLoggedIn();
        createNewEstimate('Upload Single File');
        drawingsPage.uploadFilesOneByOne('E4.05 Roof Level Power Plan.pdf'); 
    })

    afterAll(() => {
        deleteEstimates('Upload Single File');
    });
    
    it('ensure that drawing edit can be canceled using ESCAPE', ()=> {
        drawingsPage.enterNewDrawingName(0,'TEST');
        drawingsPage.cancelEditUsingEscapeKey(0);
        expect(drawingsPage.getDrawingNameText(0)).toEqual('E4.05 Roof Level Power Plan');
    })

    it('ensure that drawing edit can be commited using accept button', ()=> {
        drawingsPage.enterNewDrawingName(0,'TEST');
        drawingsPage.cancelEditUsingCancelEditButton(0);
        expect(drawingsPage.getDrawingNameText(0)).toEqual('E4.05 Roof Level Power Plan');
    })

    it('ensure that drawing edit can be commited using ENTER', ()=> {
        drawingsPage.enterNewDrawingName(0,'TEST-ENTER');
        drawingsPage.commitEditUsingEnterKey(0);
        expect(drawingsPage.getDrawingNameText(0)).toEqual('TEST-ENTER');
    })

    it('ensure that drawing edit can be commited using accept button', ()=> {
        drawingsPage.enterNewDrawingName(0,'TEST');
        drawingsPage.commitEditUingAcceptEditButton(0);
        expect(drawingsPage.getDrawingNameText(0)).toEqual('TEST');
    })

    it('ensure that long drawing name can be entered', ()=> {
        drawingsPage.enterNewDrawingName(0,"Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.");
        drawingsPage.commitEditUingAcceptEditButton(0);
        expect(drawingsPage.getDrawingNameText(0)).toEqual("Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.");
    })
})