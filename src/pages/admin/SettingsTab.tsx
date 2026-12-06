import React from 'react';
import { Button, TextField } from '@mui/material';
import axios from 'axios';
import { toast } from 'react-toastify';
import { API_ROUTES } from '../../routes';
import { getUniqueId } from '../../scripts/unique-id-manager';
import { useSiteStatus } from '../../components/contexts/site-status';
import { changeModals } from '../../components/modals/modals';
import { handleError } from '../../utils/handle-error';

const SettingsTab = () => {
  const site = useSiteStatus();
  const [message, setMessage] = React.useState(
    site.message,
  );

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
