import {
    type CSSProperties,
    type ReactElement,
    useEffect,
    useState,
} from 'react';

import type { Logger } from '../../../../../../dist/esm/index.js';
import { useDIContext } from '../../../../../../dist/esm/index.react.js';
import AuthApp from './apps/Auth/AuthApp.js';
import SpotifyApp from './apps/Spotify/SpotifyApp.js';
import StravaApp from './apps/Strava/StravaApp.js';
import TradingApp from './apps/Trading/TradingApp.js';
import { GlobalContextProvider } from './GlobalContext.js';
import Header from './Header.js';
import Loader from './Loader.js';
import OpenAPICard from './OpenAPICard.js';
import OTLCard from './OTLCard.js';

const COLUMN: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    minWidth: 0,
};

const LABEL: CSSProperties = {
    color: 'var(--ink-3)',
    fontSize: 11,
    letterSpacing: '0.08em',
    margin: 0,
    textTransform: 'uppercase',
};

export default function Root(): ReactElement {
    const { container, i18nManager } = useDIContext();

    const [logger] = useState(container.get<Logger>('Logger'));

    const [initializing, setInitializing] = useState(true);

    useEffect(() => {
        (async () => {
            logger.debug('Initializing i18n');
            await i18nManager.init();
            await i18nManager.changeLang('en');
            logger.debug('Done initializing i18n');
            setInitializing(false);
        })();
    }, [i18nManager, logger]);

    return (
        <GlobalContextProvider>
            {initializing && <Loader />}

            {!initializing && (
                <div className="blueprint" style={{ minHeight: '100vh' }}>
                    <Header />
                    <div
                        style={{
                            alignItems: 'flex-start',
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: 27,
                            padding: 27,
                        }}
                    >
                        <aside
                            style={{
                                ...COLUMN,
                                flex: '1 1 420px',
                            }}
                        >
                            <p style={LABEL}>Tools</p>
                            <OpenAPICard />
                            <OTLCard />
                        </aside>
                        <main style={{ ...COLUMN, flex: '3 1 500px' }}>
                            <p style={LABEL}>Apps</p>
                            <AuthApp />
                            <SpotifyApp />
                            <StravaApp />
                            <TradingApp />
                        </main>
                    </div>
                </div>
            )}
        </GlobalContextProvider>
    );
}
