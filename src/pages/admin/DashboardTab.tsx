import React from 'react';
import { useSiteStatus } from '../../components/contexts/site-status';

/** Placeholder until there is real data to show. */
const DashboardTab = () => {
  const site = useSiteStatus();

  return (
    <div>
      <h2>Dashboard</h2>

      <section>
        <h3>Site status</h3>
        <p>
          {site.locked
            ? 'Locked — only admins can use the site.'
            : 'Open to everyone.'}
        </p>
      </section>

      <section>
        <h3>Overview</h3>
        <p className="placeholder">
          Charts and counters will go here: new
          posts and comments per day, sign-ups,
          reports awaiting review, and so on.
          Nothing is wired up yet.
        </p>
      </section>

      <section>
        <h3>Recent activity</h3>
        <p className="placeholder">
          A live feed of admin actions and flagged
          content belongs here.
        </p>
      </section>
    </div>
  );
};

export default DashboardTab;
