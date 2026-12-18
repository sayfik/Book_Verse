import { Check, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useLocale } from '../context/LocaleContext';
import { FAQ_ITEMS } from '../data/books';

export function ContactPage() {
  const { t, loc } = useLocale();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('general');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !email.includes('@') || !message.trim()) {
      setError(t.checkout.validationError);
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div className="bg-[#0B0B0D] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="max-w-3xl border-b border-white/[0.08] pb-10">
          <p className="text-xs tracking-[0.14em] text-[#C8A464]">{t.contact.kicker}</p>
          <h1 className="mt-4 font-editorial text-4xl sm:text-5xl font-semibold text-[#F4F1EA]">
            {t.contact.title}
          </h1>
          <p className="mt-4 text-base text-[#9C978E] leading-relaxed">{t.contact.subtitle}</p>
        </header>

        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Form Column */}
          <div className="lg:col-span-7">
            <div className="border border-white/[0.08] bg-[#131317] p-6 sm:p-8 rounded-sm">
              <h2 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">
                {t.contact.formTitle}
              </h2>

              {submitted ? (
                <div className="mt-8 py-8">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-sm bg-[#C8A464]/15 text-[#C8A464]">
                    <Check className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-editorial text-2xl font-semibold text-[#F4F1EA]">
                    {t.contact.sentTitle}
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-[#9C978E] leading-relaxed">
                    {t.contact.sentBody}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setEmail('');
                      setMessage('');
                    }}
                    className="mt-6 rounded-sm border border-white/[0.14] px-4 py-2 text-xs font-medium text-[#F4F1EA] hover:bg-white/[0.06] cursor-pointer"
                  >
                    {t.contact.sendAnother}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs text-[#9C978E]">
                        {t.contact.nameLabel}
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="mt-2 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="block text-xs text-[#9C978E]">
                        {t.contact.emailLabel}
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-2 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-topic" className="block text-xs text-[#9C978E]">
                      {t.contact.topicLabel}
                    </label>
                    <select
                      id="contact-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="mt-2 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                    >
                      <option value="general">{t.contact.topicGeneral}</option>
                      <option value="rare">{t.contact.topicRareBook}</option>
                      <option value="corporate">{t.contact.topicCorporate}</option>
                      <option value="order">{t.contact.topicOrder}</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs text-[#9C978E]">
                      {t.contact.messageLabel}
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={t.contact.messagePlaceholder}
                      className="mt-2 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#6E6A63] focus:border-[#C8A464] focus:outline-none"
                    />
                  </div>

                  {error && <p className="text-xs text-amber-400">{error}</p>}

                  <button
                    type="submit"
                    className="rounded-sm bg-[#C8A464] px-6 py-3 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors cursor-pointer"
                  >
                    {t.contact.sendMessage}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Showroom Details & FAQ */}
          <div className="space-y-10 lg:col-span-5">
            <div className="border border-white/[0.08] bg-[#131317] p-6 sm:p-8 rounded-sm">
              <h2 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">
                {t.contact.showroomTitle}
              </h2>
              <dl className="mt-6 space-y-5 text-sm">
                <div>
                  <dt className="text-xs text-[#6E6A63]">{t.contact.addressLabel}</dt>
                  <dd className="mt-1 text-[#F4F1EA]">{t.about.salonAddress}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6E6A63]">{t.contact.hoursLabel}</dt>
                  <dd className="mt-1 text-[#F4F1EA]">{t.about.salonHours}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6E6A63]">{t.contact.emailContactLabel}</dt>
                  <dd className="mt-1 font-mono text-xs text-[#C8A464]">editorial@bookverse.uz</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6E6A63]">{t.contact.phoneLabel}</dt>
                  <dd className="mt-1 font-mono text-xs text-[#F4F1EA]">+998 71 234 56 78</dd>
                </div>
              </dl>
            </div>

            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">
                {t.contact.faqTitle}
              </h2>
              <div className="mt-4 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div key={idx} className="py-4">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 text-left text-sm font-medium text-[#F4F1EA] hover:text-[#D8B77C] cursor-pointer"
                      >
                        <span>{loc(item.question)}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#9C978E] transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-3 text-sm leading-relaxed text-[#9C978E]">
                          {loc(item.answer)}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
