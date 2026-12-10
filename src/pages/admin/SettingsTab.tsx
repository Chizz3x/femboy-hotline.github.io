import React from 'react';
import {
  Autocomplete,
  Button,
  TextField,
} from '@mui/material';
import axios from 'axios';
import { toast } from 'react-toastify';
import { API_ROUTES } from '../../routes';
import { getUniqueId } from '../../scripts/unique-id-manager';
import { useSiteStatus } from '../../components/contexts/site-status';
import { changeModals } from '../../components/modals/modals';
import { handleError } from '../../utils/handle-error';
import { USER_ROLE } from '../../const';
import {
  useDispatch,
  useSelector,
} from '../../store/store';
import { fetchUser } from '../../store/slices/user';

const ROLE_LABELS: Record<number, string> = {
  [USER_ROLE.OWNER]: 'Owner',
  [USER_ROLE.ADMIN]: 'Admin',
  [USER_ROLE.USER]: 'User',
};

const SettingsTab = () => {
  const site = useSiteStatus();
  const [message, setMessage] = React.useState(
    site.message,
  );

  const { user } = useSelector((st) => st.user);
  const dispatch = useDispatch();

  // Every role except the account's real one: mocking your own role is a
  // no-op and would only be confusing.
  const roleOptions = React.useMemo(
    () =>
      Object.entries(ROLE_LABELS)
        .map(([value, label]) => ({
          label,
          value: Number(value),
        }))
        // Lower privilege is a higher number, so only equal-or-lower roles
        // may be mocked into.
        .filter(
          (o) =>
            o.value >=
            (user?.role ?? USER_ROLE.USER),
        ),
    [user?.role],
  );

  const activeMock =
    roleOptions.find(
      (o) => o.value === user?.roleMock,
    ) ?? null;

  // Clearing the field sends null, which unsets the mock.
  const setRoleMock = async (
    role: number | null,
  ) => {
    try {
      await axios.post(
        API_ROUTES.adminRoleMock,
        { role },
        { headers: { uniqueId: getUniqueId() } },
      );
      dispatch(fetchUser());
      toast(
        role === null
          ? 'Back to your real role'
          : `Now viewing as ${
              ROLE_LABELS[role] ?? 'role'
            }`,
        { type: 'success' },
      );
    } catch (error) {
      handleError(error, 'Could not switch view');
    }
  };

  // Keep the field in step when the server value is loaded or changes.
  React.useEffect(() => {
    setMessage(site.message);
  }, [site.message]);

  const setLock = async (locked: boolean) => {
    try {
      await axios.post(
        API_ROUTES.adminLockdown,
        {
          locked,
          message: locked ? message : '',
        },
        { headers: { uniqueId: getUniqueId() } },
      );
      await site.refresh();
      toast(
        locked ? 'Site locked' : 'Site unlocked',
        {
          type: 'success',
        },
      );
    } catch (error) {
      handleError(
        error,
        'Could not change lockdown',
      );
    }
  };

  const confirm = (locked: boolean) => {
    window.dispatchEvent(
      changeModals({
        ModalConfirmLockdown: {
          open: true,
          locked,
          message,
          onConfirm: () => setLock(locked),
        },
      }),
    );
  };

  return (
    <div>
      <h2>Settings</h2>

      <section>
        <h3>Site lockdown</h3>
        <p>
          {site.locked
            ? 'The site is currently locked. Only admins can use it.'
            : 'The site is open to everyone.'}
        </p>

        <TextField
          label="Message shown to visitors"
          size="small"
          fullWidth
          multiline
          minRows={3}
          inputProps={{ maxLength: 500 }}
          value={message}
          onChange={(e) =>
            setMessage(e.target.value)
          }
          disabled={site.locked}
        />

        <div className="actions">
          {site.locked ? (
            <Button
              onClick={() => confirm(false)}
            >
              Unlock site
            </Button>
          ) : (
            <Button onClick={() => confirm(true)}>
              Lock site
            </Button>
          )}
        </div>
      </section>

      <section>
        <h3>View as</h3>
        <p className="placeholder">
          Preview the site with another role. Only
          changes what you see — your admin powers
          stay active.
        </p>
        <Autocomplete
          disablePortal
          size="small"
          options={roleOptions}
          value={activeMock}
          getOptionLabel={(o) => o.label}
          isOptionEqualToValue={(o, v) =>
            o.value === v.value
          }
          onChange={(_, v) =>
            setRoleMock(v?.value ?? null)
          }
          renderInput={(params) => (
            <TextField
              {...params}
              label="View as role"
              placeholder={
                ROLE_LABELS[user?.role ?? -1] ??
                'Your real role'
              }
            />
          )}
        />
      </section>

      <section>
        <h3>More settings</h3>
        <p className="placeholder">
          Registration keys, default limits and
          moderation rules will live here.
        </p>
      </section>
    </div>
  );
};

export default SettingsTab;
