import React from 'react';
import {
  List,
  ListItemButton,
  ListItemText,
} from '@mui/material';
import { USER_ROLE } from '../../const';
import { useAuth } from '../../components/contexts/auth';
import { AdminShellStyle } from './style';
import P404 from '../404';
import DashboardTab from './DashboardTab';
import SettingsTab from './SettingsTab';

const TABS = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'settings', label: 'Settings' },
] as const;

type TabKey = (typeof TABS)[number]['key'];

/** Shell for admin tools; add a tab to TABS and a branch in the switch. */
const Admin = () => {
  const auth = useAuth();
  const [tab, setTab] =
    React.useState<TabKey>('dashboard');

  const isAdmin =
    auth.authed &&
    (auth.role ?? USER_ROLE.USER) <=
      USER_ROLE.ADMIN;

  // Non-admins get the plain 404 page: the route should look like it does not
  // exist rather than announcing that an admin area is here.
  if (auth.loaded && !isAdmin) return <P404 />;

  if (!auth.loaded) return null;

  return (
    <AdminShellStyle>
      <List className="admin-nav" disablePadding>
        {TABS.map((t) => (
          <ListItemButton
            key={t.key}
            selected={tab === t.key}
            onClick={() => setTab(t.key)}
          >
            <ListItemText primary={t.label} />
          </ListItemButton>
        ))}
      </List>

      <div className="admin-content">
        {tab === 'dashboard' ? (
          <DashboardTab />
        ) : null}
        {tab === 'settings' ? (
          <SettingsTab />
        ) : null}
      </div>
    </AdminShellStyle>
  );
};

export default Admin;
