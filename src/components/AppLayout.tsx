import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useProfile } from '../hooks/useProfile';
import { useSignOut } from '../hooks/useAuthMutations';

function navLinkClass({ isActive }: { isActive: boolean }): string {
  return `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-slate-900 text-white'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`;
}

export function AppLayout() {
  const { user } = useAuth();
  const profile = useProfile(user?.id);
  const signOut = useSignOut();
  const navigate = useNavigate();

  const displayName = profile.data?.name || user?.email || 'Account';

  function handleSignOut() {
    signOut.mutate(undefined, {
      onSettled: () => {
        navigate('/login', { replace: true });
      },
    });
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-4 py-3">
          <Link
            to="/transactions"
            className="text-lg font-semibold text-slate-900"
          >
            Expense Tracker
          </Link>

          <nav
            aria-label="Main navigation"
            className="order-3 flex w-full gap-1 sm:order-2 sm:ml-4 sm:w-auto"
          >
            <NavLink to="/transactions" className={navLinkClass}>
              Transactions
            </NavLink>
            <NavLink to="/categories" className={navLinkClass}>
              Categories
            </NavLink>
          </nav>

          <div className="order-2 ml-auto flex items-center gap-3 sm:order-3">
            <span
              className="hidden max-w-40 truncate text-sm text-slate-600 sm:inline"
              title={displayName}
            >
              {displayName}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signOut.isPending}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {signOut.isPending ? 'Signing out...' : 'Log out'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
