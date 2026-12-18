import { Shield, ShieldOff } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLocale } from '../../context/LocaleContext';
import { useStore } from '../../context/StoreContext';
import { ADMIN_TRANSLATIONS } from '../../data/adminTranslations';
import { apiRequest } from '../../lib/apiClient';
import { updateUserRoleAdmin } from '../../lib/firestoreService';
import type { UserProfile, UserRole } from '../../types/book';

interface AdminUsersTabProps {
  users: UserProfile[];
  onChanged: () => Promise<void>;
}

const BOOTSTRAPPED_ADMIN_EMAIL = 'komilsay777@gmail.com';

export function AdminUsersTab({ users, onChanged }: AdminUsersTabProps) {
  const { locale } = useLocale();
  const { user: currentUser } = useAuth();
  const { showToast } = useStore();
  const at = ADMIN_TRANSLATIONS[locale].admin.users;
  const profileLabels = ADMIN_TRANSLATIONS[locale].profile;

  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleChangeRole = async (target: UserProfile, nextRole: UserRole) => {
    if (!currentUser) return;
    setBusyUid(target.uid);
    setError('');

    try {
      // Backend Firebase Admin SDK validation & self-demotion protection
      await apiRequest('/api/admin/validate/role', {
        method: 'POST',
        body: {
          targetUid: target.uid,
          role: nextRole,
        },
      });

      await updateUserRoleAdmin(target, nextRole, currentUser.uid);
      await onChanged();
      showToast(at.roleUpdated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update user role.');
    } finally {
      setBusyUid(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <h2 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">{at.heading}</h2>
      </div>

      <p className="border border-white/[0.08] bg-[#131317] px-4 py-3 rounded-sm text-xs leading-relaxed text-[#9C978E]">
        {at.securityNote}
      </p>

      {error && (
        <div className="rounded-sm border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-300">
          {error}
        </div>
      )}

      <div className="border border-white/[0.08] bg-[#131317] rounded-sm overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/[0.08] text-[#6E6A63]">
            <tr>
              <th className="px-4 py-3 font-medium">{at.name}</th>
              <th className="px-4 py-3 font-medium">{at.email}</th>
              <th className="px-4 py-3 font-medium">{at.location}</th>
              <th className="px-4 py-3 font-medium">{at.joined}</th>
              <th className="px-4 py-3 font-medium">{at.role}</th>
              <th className="px-4 py-3 font-medium text-right">{at.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {users.map((item) => {
              const isSelf = currentUser?.uid === item.uid;
              const isPrimaryAdmin = item.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL;
              const isAdminRole = item.role === 'admin' || isPrimaryAdmin;
              const canDemote = !isSelf && !isPrimaryAdmin;

              return (
                <tr key={item.uid} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {item.avatarUrl ? (
                        <img
                          src={item.avatarUrl}
                          alt={item.displayName}
                          referrerPolicy="no-referrer"
                          className="h-8 w-8 rounded-full border border-white/[0.12] object-cover shrink-0"
                        />
                      ) : (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.12] bg-[#0B0B0D] font-editorial text-sm font-semibold text-[#C8A464] shrink-0">
                          {(item.displayName || item.email || 'R').slice(0, 1).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-[#F4F1EA]">{item.displayName}</p>
                        <p className="text-[11px] text-[#6E6A63]">
                          {isSelf ? at.currentUserTag : isPrimaryAdmin ? at.bootstrappedTag : item.phone || '—'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-[#9C978E] whitespace-nowrap">
                    {item.email}
                  </td>
                  <td className="px-4 py-3 text-[#9C978E] whitespace-nowrap">
                    {[item.city, item.country].filter(Boolean).join(', ') || '—'}
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-[#9C978E] whitespace-nowrap">
                    {item.createdAt ? item.createdAt.slice(0, 10) : '—'}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={isAdminRole ? 'text-[#C8A464] font-medium' : 'text-[#9C978E]'}>
                      {isAdminRole ? profileLabels.roleAdmin : profileLabels.roleCustomer}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {isAdminRole ? (
                      canDemote ? (
                        <button
                          type="button"
                          disabled={busyUid === item.uid}
                          onClick={() => handleChangeRole(item, 'customer')}
                          className="inline-flex items-center gap-1.5 rounded-sm border border-white/[0.12] px-3 py-1.5 text-xs text-[#9C978E] hover:border-amber-400 hover:text-amber-300 disabled:opacity-50 cursor-pointer"
                        >
                          <ShieldOff className="h-3.5 w-3.5" />
                          <span>{at.demoteToCustomer}</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#6E6A63]">
                          {isPrimaryAdmin ? at.bootstrappedTag : at.currentUserTag}
                        </span>
                      )
                    ) : (
                      <button
                        type="button"
                        disabled={busyUid === item.uid}
                        onClick={() => handleChangeRole(item, 'admin')}
                        className="inline-flex items-center gap-1.5 rounded-sm border border-[#C8A464]/50 px-3 py-1.5 text-xs text-[#C8A464] hover:bg-[#C8A464]/10 disabled:opacity-50 cursor-pointer"
                      >
                        <Shield className="h-3.5 w-3.5" />
                        <span>{at.promoteToAdmin}</span>
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
