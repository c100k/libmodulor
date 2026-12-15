import type { ReactElement } from 'react';

import { useUC } from '../../../../../../../../dist/esm/index.react.js';
import {
    CreateActivityUCD,
    Manifest,
} from '../../../../../../../apps/Strava/index.js';
import { AppContextProvider } from '../../AppContext.js';
import AppSection from '../../AppSection.js';
import { useGlobalContext } from '../../GlobalContext.js';
import UCPanel from '../../UCPanel.js';

export default function StravaApp(): ReactElement {
    const { auth } = useGlobalContext();

    const [createActivityUC] = useUC(Manifest, CreateActivityUCD, auth);

    return (
        <AppContextProvider manifest={Manifest} menu={[createActivityUC]}>
            <AppSection uc={createActivityUC}>
                <UCPanel uc={createActivityUC} />
            </AppSection>
        </AppContextProvider>
    );
}
