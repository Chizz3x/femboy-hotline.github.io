import React, {
  createContext,
  useContext,
  useState,
} from 'react';
import axios from 'axios';
import { API_ROUTES } from '../../../routes';

const LOCKED_EVENT = 'siteLocked';

/** Called by the axios interceptor when the API reports a lockdown. */
export const signalSiteLocked = (
  message: string,
) => {
  window.dispatchEvent(
    new CustomEvent(LOCKED_EVENT, {
      detail: { message },
    }),
  );
};

const SiteStatusContext =
  createContext<NSiteStatus.IValue>({
    locked: false,
    message: '',
    loaded: true,
    refresh: async () => {},
  });

export const SiteStatusProvider: React.FC<
  React.PropsWithChildren
> = ({ children }) => {
  const [state, setState] = useState<{
    locked: boolean;
    message: string;
    // False until the first check completes, so the site does not render
    // once and then flip to the lockdown screen.
    loaded: boolean;
  }>({
    locked: false,
    message: '',
    loaded: false,
  });

  const refresh = React.useCallback(async () => {
    try {
      const res = await axios.get(
        API_ROUTES.siteStatus,
        { silent: true },
      );
      const data = res?.data?.data;
      // Unreachable or malformed means "not locked": fail open, otherwise a
      // network blip would take the whole site down.
      setState({
        locked: !!data?.locked,
        message: data?.message || '',
        loaded: true,
      });
    } catch {
      setState({
        locked: false,
        message: '',
        loaded: true,
      });
    }
  }, []);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  // Coming back to the tab is the moment a user expects the site to be back:
  // re-check so an unlock takes effect without a reload.
  React.useEffect(() => {
    window.addEventListener('focus', refresh);
    return () =>
      window.removeEventListener(
        'focus',
        refresh,
      );
  }, [refresh]);

  React.useEffect(() => {
    const onLocked = (e: Event) => {
      const { message } =
        (e as CustomEvent<{ message: string }>)
          .detail || {};
      setState((prev) => ({
        ...prev,
        locked: true,
        message: message || '',
        loaded: true,
      }));
    };

    window.addEventListener(
      LOCKED_EVENT,
      onLocked,
    );
    return () =>
      window.removeEventListener(
        LOCKED_EVENT,
        onLocked,
      );
  }, []);

  const value = React.useMemo(
    () => ({ ...state, refresh }),
    [state, refresh],
  );

  return (
    <SiteStatusContext.Provider value={value}>
      {children}
    </SiteStatusContext.Provider>
  );
};

export const useSiteStatus = () =>
  useContext(SiteStatusContext);

export namespace NSiteStatus {
  export interface IValue {
    locked: boolean;
    message: string;
    /** False until the first status check has returned. */
    loaded: boolean;
    refresh: () => Promise<void>;
  }
}
