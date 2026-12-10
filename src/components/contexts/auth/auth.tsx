import React, {
  createContext,
  useContext,
  useState,
} from 'react';
import { v4 as uuid } from 'uuid';
import { Auth } from '../../../utils/auth';
import { useDispatch } from '../../../store/store';
import { setUserSynced } from '../../../store/slices/user';

const getAuthValue = (
  override?: Partial<NAuthContext.IValue>,
): NAuthContext.IValue => {
  return {
    authed: false,
    role: null,
    loaded: false,
    seed: 'init',
    ...override,
  };
};

const defaultValue = getAuthValue();

const AuthContext = createContext(defaultValue);

export const AuthProvider: React.FC<
  React.PropsWithChildren
> = ({ children }) => {
  const [value, setValue] =
    useState<NAuthContext.IValue>(defaultValue);

  const checking = React.useRef(false);

  const dispatch = useDispatch();

  // Anything that can change the session fires this: login, logout, password
  // reset, a redirect back from an OAuth flow. The token itself is an
  // HttpOnly cookie, so the only source of truth is asking the server.
  const [seed, setSeed] = useState(uuid());

  // The single auth check. Its result is pushed into both the context and the
  // store, so the two can never disagree about who is signed in.
  const setAuthData = async () => {
    const user = await Auth.currentUser();
    setValue(
      getAuthValue({
        authed: !!user,
        role: user?.role ?? null,
        loaded: true,
        seed: uuid(),
      }),
    );
    dispatch(setUserSynced(user ?? null));

    checking.current = false;
  };

  React.useEffect(() => {
    if (checking.current) return;
    checking.current = true;
    setAuthData();
  }, [seed]);

  React.useEffect(() => {
    const checkAuth = () => {
      if (checking.current) return;
      checking.current = true;
      setAuthData();
    };

    window.addEventListener(
      'checkAuth',
      checkAuth,
    );

    return () => {
      window.removeEventListener(
        'checkAuth',
        checkAuth,
      );
    };
  }, []);

  // Some places need to force a re-check (e.g. after the Discord callback
  // redirects back as a full page load).
  React.useEffect(() => {
    const bump = () => setSeed(uuid());
    window.addEventListener('bumpAuth', bump);
    return () =>
      window.removeEventListener(
        'bumpAuth',
        bump,
      );
  }, []);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth =
  (): NAuthContext.IValue => {
    const context = useContext(AuthContext);
    if (!context) {
      throw new Error(
        'useAuth must be used within AuthProvider',
      );
    }
    return context;
  };

export namespace NAuthContext {
  export interface IValue {
    /** The token is an HttpOnly cookie now, so it is never exposed here. */
    token?: null;
    authed: boolean;
    /** Backend role value; null when signed out. */
    role: number | null;
    loaded: boolean;
    seed: string;
  }
}
