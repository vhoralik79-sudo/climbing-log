import { NavLink, Outlet } from 'react-router';
import styles from './Layout.module.css';

const tabs = [
  { to: '/', label: 'Dnes', end: true },
  { to: '/historie', label: 'Historie' },
  { to: '/statistiky', label: 'Statistiky' },
  { to: '/profil', label: 'Profil' },
];

const tabClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? `${styles.tab} ${styles.active}` : styles.tab;

export function Layout() {
  const [first, second, ...rest] = tabs;

  return (
    <div className={styles.shell}>
      <main className={styles.content}>
        <Outlet />
      </main>

      <nav className={styles.tabBar} aria-label="Hlavní navigace">
        {[first, second].map((tab) => (
          <NavLink key={tab.to} to={tab.to} end={tab.end} className={tabClass}>
            {tab.label}
          </NavLink>
        ))}
        <NavLink to="/zapis" className={styles.logButton} aria-label="Nový zápis">
          + Zápis
        </NavLink>
        {rest.map((tab) => (
          <NavLink key={tab.to} to={tab.to} className={tabClass}>
            {tab.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
