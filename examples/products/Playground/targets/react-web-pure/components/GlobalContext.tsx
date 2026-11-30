import {
    createContext,
    type Dispatch,
    type PropsWithChildren,
    type SetStateAction,
    useContext,
    useEffect,
    useState,
} from 'react';

import type {
    I18nLanguageCode,
    I18nManager,
    JWTManagerPayload,
    UCAuth,
} from '../../../../../../dist/esm/index.js';
import { useDIContext } from '../../../../../../dist/esm/index.react.js';

export interface GlobalContextT {
    auth: UCAuth | null;
    changeLang: I18nManager['changeLang'];
    lang: I18nLanguageCode;
    setAuth: Dispatch<SetStateAction<UCAuth | null>>;
}

const AUTH_STORAGE_KEY = 'auth';

function readAuth(): UCAuth | null {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
        return null;
    }
    const auth = JSON.parse(raw) as JWTManagerPayload & UCAuth;
    if (!auth.exp || auth.exp * 1000 <= Date.now()) {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        return null;
    }
    return auth;
}

export const GlobalContext = createContext<GlobalContextT>(
    // @ts-expect-error : must pass an initial value
    undefined,
);

export function useGlobalContext(): GlobalContextT {
    return useContext(GlobalContext);
}

export function GlobalContextProvider({ children }: PropsWithChildren) {
    const { i18nManager } = useDIContext();

    const [auth, setAuth] = useState<GlobalContextT['auth']>(readAuth);
    const [lang, setLang] = useState<I18nLanguageCode>(i18nManager.l());

    useEffect(() => {
        if (auth) {
            localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
        } else {
            localStorage.removeItem(AUTH_STORAGE_KEY);
        }
    }, [auth]);

    const changeLang = async (l: I18nLanguageCode) => {
        await i18nManager.changeLang(l);
        setLang(l);
    };

    return (
        <GlobalContext.Provider value={{ auth, changeLang, lang, setAuth }}>
            {children}
        </GlobalContext.Provider>
    );
}
