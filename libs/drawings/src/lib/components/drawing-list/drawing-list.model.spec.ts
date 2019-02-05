import { DrawingListModel } from "./drawing-list.model";

describe('DrawingListModel', () => {

    it('should create', () => {
        const subject = new DrawingListModel(<any>{});
        expect(subject).toBeTruthy();
    });

    it('should provide the drawing image path ', () => {
        const drawing = { imagePath: "image-path" }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.imagePath).toEqual('image-path')
    });

    it('should provide the drawing thumbnail path ', () => {
        const drawing = { thumbnailPath: "thumbnail-path" }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.thumbnailPath).toEqual('thumbnail-path')
    });

    it('should provide the drawing name', () => {
        const subject = new DrawingListModel(<any>{ name: 'drawing-name' });
        
        expect(subject.name).toEqual('drawing-name')
    });

    it('should exclude the .pdf file extension on the drawing name', () => {
        const subject = new DrawingListModel(<any>{ name: 'drawing-name.pdf' });
        
        expect(subject.name).toEqual('drawing-name')
    });    

    it('should set the drawing name', () => {
        const subject = new DrawingListModel(<any>{ name: 'drawing-name' });
        
        subject.name = 'drawing-name-edit';
       
        expect(subject.name).toEqual('drawing-name-edit');
    });

    it('should provide the drawing scale name when a drawing has a scale', () => {
      const drawing = { scaleId: 'drawing-scale-name' };
      const subject = new DrawingListModel(<any>drawing);
      expect(subject.scale).toEqual(drawing.scaleId);
    });

    it('should provide a appropriate scale name when a drawing has no scale', () => {
        const drawing = { scaleId: undefined }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.scale).toEqual('Not set')
    });

    it('should provide the drawing create date', () => {
      const drawing = { createdDate: '2000-01-01' };
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.createdDate).toEqual('2000-01-01')
    });
   
    it('should provide the drawing converting status', () => {
        const drawing = { isConverting: true }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.isConverting).toBe(true);
    });

    it('should provide the drawing order', () => {
        const drawing = { order: 1 }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.order).toBe(1);
    });

    describe('Property: disabled', () => {
        it('should be flagged as disabled when the drawing is converting', () => {
            const drawing = { isConverting: true }
            const subject = new DrawingListModel(<any>drawing);

            expect(subject.disabled).toBe(true);
        });
    });
});

