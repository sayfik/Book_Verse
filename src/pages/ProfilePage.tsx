import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  LogOut,
  RefreshCw,
  Send,
  Shield,
  Unlink,
  Upload,
  User,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import { ADMIN_TRANSLATIONS } from '../data/adminTranslations';
import { createTelegramLinkCode, unlinkTelegramAccount } from '../lib/firestoreService';

export function ProfilePage() {
  const { locale } = useLocale();
  const at = ADMIN_TRANSLATIONS[locale];
  const {
    user,
    profile,
    authReady,
    isAdmin,
    refreshProfile,
    updateProfileData,
    uploadAvatar,
    signOut,
  } = useAuth();
  const { showToast } = useStore();
  const navigate = useNavigate();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Uzbekistan');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState('');

  // Telegram account linking state
  const [botUsername, setBotUsername] = useState<string>('');
  const [linkCode, setLinkCode] = useState<{ code: string; expiresAt: string } | null>(null);
  const [generatingCode, setGeneratingCode] = useState(false);
  const [unlinkingTelegram, setUnlinkingTelegram] = useState(false);
  const [checkingTelegram, setCheckingTelegram] = useState(false);
  const [copiedCommand, setCopiedCommand] = useState(false);
  const [telegramError, setTelegramError] = useState('');

  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.displayName || '');
    setPhone(profile.phone || '');
    setCountry(profile.country || 'Uzbekistan');
    setCity(profile.city || '');
    setAddress(profile.address || '');
    setPostalCode(profile.postalCode || '');
  }, [profile]);

  useEffect(() => {
    let active = true;
    fetch('/api/telegram/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { botUsername?: string | null } | null) => {
        if (active && data?.botUsername) {
          setBotUsername(data.botUsername);
        }
      })
      .catch(() => {
        // Non-blocking metadata check
      });
    return () => {
      active = false;
    };
  }, []);

  if (!authReady) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-center text-sm text-[#9C978E]">
        {at.auth.processing}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-[#0B0B0D] py-16 sm:py-24">
        <div className="mx-auto max-w-lg px-4 text-center">
          <div className="border border-white/[0.08] bg-[#131317] p-8 rounded-sm">
            <User className="mx-auto h-9 w-9 text-[#6E6A63]" />
            <h1 className="mt-4 font-editorial text-3xl font-semibold text-[#F4F1EA]">
              {at.profile.signInRequiredTitle}
            </h1>
            <p className="mt-2 text-sm text-[#9C978E]">{at.profile.signInRequiredBody}</p>
            <Link
              to="/auth"
              state={{ from: '/profile' }}
              className="mt-7 inline-flex items-center gap-2 rounded-sm bg-[#C8A464] px-6 py-3 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors"
            >
              <span>{at.nav.signIn}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSavedNotice(false);
    setSaving(true);
    try {
      await updateProfileData({
        displayName: displayName.trim() || profile?.displayName || 'Reader',
        phone: phone.trim(),
        country: country.trim(),
        city: city.trim(),
        address: address.trim(),
        postalCode: postalCode.trim(),
      });
      setSavedNotice(true);
      showToast(at.profile.savedMessage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      await uploadAvatar(file);
      showToast(at.profile.avatarUpdated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Avatar upload failed.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleGenerateTelegramCode = async () => {
    setTelegramError('');
    setGeneratingCode(true);
    setCopiedCommand(false);
    try {
      const created = await createTelegramLinkCode(user.uid, user.email ?? '', locale);
      setLinkCode(created);
      showToast(at.profile.telegram.codeGeneratedToast);
    } catch (err) {
      setTelegramError(
        err instanceof Error ? err.message : 'Could not create Telegram link code.'
      );
    } finally {
      setGeneratingCode(false);
    }
  };

  const handleCopyTelegramCommand = async () => {
    if (!linkCode) return;
    const command = `/start link_${linkCode.code}`;
    try {
      await navigator.clipboard.writeText(command);
      setCopiedCommand(true);
      window.setTimeout(() => setCopiedCommand(false), 2000);
    } catch {
      setTelegramError(command);
    }
  };

  const handleRefreshTelegramStatus = async () => {
    setCheckingTelegram(true);
    setTelegramError('');
    try {
      await refreshProfile();
    } finally {
      setCheckingTelegram(false);
    }
  };

  const handleUnlinkTelegram = async () => {
    setTelegramError('');
    setUnlinkingTelegram(true);
    try {
      await unlinkTelegramAccount(user.uid, profile?.telegramChatId);
      setLinkCode(null);
      await refreshProfile();
      showToast(at.profile.telegram.unlinkedToast);
    } catch (err) {
      setTelegramError(
        err instanceof Error ? err.message : 'Could not disconnect Telegram account.'
      );
    } finally {
      setUnlinkingTelegram(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const isTelegramLinked = Boolean(profile?.telegramChatId);
  const telegramCommand = linkCode ? `/start link_${linkCode.code}` : '';
  const telegramDeepLink =
    linkCode && botUsername
      ? `https://t.me/${encodeURIComponent(botUsername)}?start=${encodeURIComponent(`link_${linkCode.code}`)}`
      : '';

  return (
    <div className="bg-[#0B0B0D] py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <header className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs tracking-[0.14em] text-[#C8A464]">{at.profile.kicker}</p>
            <h1 className="mt-2 font-editorial text-4xl sm:text-5xl font-semibold text-[#F4F1EA]">
              {at.profile.title}
            </h1>
            <p className="mt-2 text-sm text-[#9C978E]">{at.profile.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 rounded-sm border border-white/[0.14] px-4 py-2.5 text-xs font-medium text-[#F4F1EA] hover:border-[#C8A464] hover:text-[#C8A464] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{at.profile.signOutButton}</span>
          </button>
        </header>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left column: Avatar + Role + Telegram + Quick Links */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="border border-white/[0.08] bg-[#131317] p-6 rounded-sm">
              <h2 className="text-xs font-semibold text-[#F4F1EA]">{at.profile.avatarSection}</h2>
              <div className="mt-5 flex items-center gap-4">
                {profile?.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.displayName}
                    referrerPolicy="no-referrer"
                    className="h-16 w-16 rounded-full border border-white/[0.14] object-cover shrink-0"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/[0.14] bg-[#0B0B0D] font-editorial text-2xl font-semibold text-[#C8A464] shrink-0">
                    {(profile?.displayName || user.email || 'R').slice(0, 1).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#F4F1EA] truncate">
                    {profile?.displayName || user.displayName}
                  </p>
                  <p className="font-mono text-xs text-[#6E6A63] truncate">{user.email}</p>
                  <p className="mt-1 text-[11px] text-[#9C978E]">
                    {isAdmin ? at.profile.roleAdmin : at.profile.roleCustomer} ·{' '}
                    {user.emailVerified ? at.profile.emailVerified : at.profile.emailUnverified}
                  </p>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-sm border border-white/[0.14] px-4 py-2 text-xs font-medium text-[#F4F1EA] hover:border-[#C8A464] hover:text-[#C8A464] transition-colors disabled:opacity-60 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? at.profile.uploading : at.profile.uploadAvatar}</span>
              </button>
              <p className="mt-2.5 text-[11px] text-[#6E6A63]">{at.profile.avatarHint}</p>
            </div>

            {/* Telegram Bot Linking & Notifications Card */}
            <div className="border border-white/[0.08] bg-[#131317] p-6 rounded-sm space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Send className="h-4 w-4 text-[#C8A464] shrink-0" />
                  <h2 className="text-xs font-semibold text-[#F4F1EA]">
                    {at.profile.telegram.sectionTitle}
                  </h2>
                </div>
                <span
                  className={`text-[10px] font-medium tracking-[0.06em] uppercase ${
                    isTelegramLinked ? 'text-[#C8A464]' : 'text-[#6E6A63]'
                  }`}
                >
                  {isTelegramLinked
                    ? at.profile.telegram.linkedBadge
                    : at.profile.telegram.notLinkedBadge}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-[#9C978E]">
                {at.profile.telegram.subtitle}
              </p>

              {isTelegramLinked ? (
                <div className="space-y-3">
                  <div className="rounded-sm border border-[#C8A464]/30 bg-[#0B0B0D] px-3.5 py-2.5 space-y-1">
                    {profile?.telegramUsername && (
                      <p className="text-xs font-medium text-[#F4F1EA]">
                        @{profile.telegramUsername}
                      </p>
                    )}
                    <p className="font-mono text-[11px] text-[#9C978E]">
                      {at.profile.telegram.chatIdLabel}: {profile?.telegramChatId}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={unlinkingTelegram}
                    onClick={handleUnlinkTelegram}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-white/[0.14] px-4 py-2 text-xs font-medium text-[#F4F1EA] hover:border-amber-400/70 hover:text-amber-300 transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <Unlink className="h-3.5 w-3.5" />
                    <span>
                      {unlinkingTelegram
                        ? at.profile.telegram.unlinking
                        : at.profile.telegram.unlinkButton}
                    </span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <button
                    type="button"
                    disabled={generatingCode}
                    onClick={handleGenerateTelegramCode}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#C8A464] px-4 py-2.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>
                      {generatingCode
                        ? at.profile.telegram.generating
                        : at.profile.telegram.generateCode}
                    </span>
                  </button>

                  {linkCode && (
                    <div className="space-y-2.5 rounded-sm border border-white/[0.1] bg-[#0B0B0D] p-3.5">
                      <code className="block break-all font-mono text-xs text-[#C8A464]">
                        {telegramCommand}
                      </code>
                      <p className="text-[11px] leading-relaxed text-[#9C978E]">
                        {at.profile.telegram.expiresHint}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleCopyTelegramCommand}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-sm border border-white/[0.14] px-3 py-1.5 text-[11px] font-medium text-[#F4F1EA] hover:border-[#C8A464] hover:text-[#C8A464] transition-colors cursor-pointer"
                        >
                          {copiedCommand ? (
                            <Check className="h-3 w-3 text-[#C8A464]" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          <span>
                            {copiedCommand
                              ? at.profile.telegram.copied
                              : at.profile.telegram.copyCommand}
                          </span>
                        </button>

                        {telegramDeepLink && (
                          <a
                            href={telegramDeepLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-sm border border-[#C8A464]/40 bg-[#C8A464]/10 px-3 py-1.5 text-[11px] font-medium text-[#C8A464] hover:bg-[#C8A464]/20 transition-colors"
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span>{at.profile.telegram.openInTelegram}</span>
                          </a>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={checkingTelegram}
                        onClick={handleRefreshTelegramStatus}
                        className="inline-flex w-full items-center justify-center gap-1.5 pt-1 text-[11px] text-[#9C978E] hover:text-[#F4F1EA] transition-colors disabled:opacity-60 cursor-pointer"
                      >
                        <RefreshCw
                          className={`h-3 w-3 ${checkingTelegram ? 'animate-spin' : ''}`}
                        />
                        <span>{at.profile.telegram.refreshStatus}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {telegramError && <p className="text-[11px] text-amber-400">{telegramError}</p>}

              <p className="border-t border-white/[0.06] pt-3 font-mono text-[10px] text-[#6E6A63]">
                {at.profile.telegram.commandsHint}
              </p>
            </div>

            <div className="border border-white/[0.08] bg-[#131317] p-6 rounded-sm space-y-3">
              <h2 className="text-xs font-semibold text-[#F4F1EA]">{at.profile.quickLinks}</h2>
              <Link
                to="/orders"
                className="flex items-center justify-between rounded-sm border border-white/[0.08] bg-[#0B0B0D] px-4 py-3 text-xs text-[#F4F1EA] hover:border-[#C8A464] transition-colors"
              >
                <span>{at.profile.viewOrders}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#C8A464]" />
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="flex items-center justify-between rounded-sm border border-[#C8A464]/40 bg-[#C8A464]/10 px-4 py-3 text-xs font-medium text-[#C8A464] hover:bg-[#C8A464]/15 transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <Shield className="h-3.5 w-3.5" />
                    <span>{at.profile.openAdminPanel}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </aside>

          {/* Right column: Profile form */}
          <form
            onSubmit={handleSave}
            className="border border-white/[0.08] bg-[#131317] p-6 sm:p-8 rounded-sm lg:col-span-8 space-y-5"
          >
            <h2 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">
              {at.profile.personalInfo}
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prof-name" className="block text-xs text-[#9C978E]">
                  {at.profile.displayName}
                </label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="mt-1.5 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prof-email" className="block text-xs text-[#9C978E]">
                  {at.profile.email}
                </label>
                <input
                  id="prof-email"
                  type="email"
                  disabled
                  value={user.email ?? ''}
                  className="mt-1.5 w-full rounded-sm border border-white/[0.08] bg-[#0B0B0D]/60 px-3.5 py-2.5 text-sm text-[#6E6A63]"
                />
              </div>

              <div>
                <label htmlFor="prof-phone" className="block text-xs text-[#9C978E]">
                  {at.profile.phone}
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  className="mt-1.5 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prof-country" className="block text-xs text-[#9C978E]">
                  {at.profile.country}
                </label>
                <input
                  id="prof-country"
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="mt-1.5 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prof-city" className="block text-xs text-[#9C978E]">
                  {at.profile.city}
                </label>
                <input
                  id="prof-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1.5 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prof-postal" className="block text-xs text-[#9C978E]">
                  {at.profile.postalCode}
                </label>
                <input
                  id="prof-postal"
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="mt-1.5 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="prof-address" className="block text-xs text-[#9C978E]">
                  {at.profile.address}
                </label>
                <input
                  id="prof-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="mt-1.5 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                />
              </div>
            </div>

            {error && <p className="text-xs text-amber-400">{error}</p>}

            {savedNotice && (
              <div className="flex items-center gap-2 text-xs text-[#C8A464]">
                <Check className="h-4 w-4" />
                <span>{at.profile.savedMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="rounded-sm bg-[#C8A464] px-6 py-3 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {saving ? at.profile.saving : at.profile.saveChanges}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
