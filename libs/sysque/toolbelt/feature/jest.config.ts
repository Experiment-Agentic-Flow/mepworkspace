import jestConfigBuilder from '../../../../jest.config-builder';

export default jestConfigBuilder('sysque/toolbelt/feature', {
    coverageThreshold: {
        global : {
            functions : 92,
            statements : 94,
            branches : 82,
            lines : 94,
        },
    },
});