import RecruitmentNotice from './RecruitmentNotice';
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Users, Ticket, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';

const joinCopy = {
  ja: {
    sectionSubtitle: 'TEDxWUSHS Youthへの参加方法と最新情報をご案内します。',
    optionsHeading: '参加方法と最新情報',
    applicationsUpdate: 'TEDx WUSHS Youth 2026は無事に開催することができました。ご参加・ご協力ありがとうございました。',
    teamDescription: '来年度（2027年）の運営チームメンバー募集は公式SNSで行います。',
    teamAction: '募集状況を見る',
    audienceDescription: '2026年のイベントは終了しました。当日の写真と配布パンフレットをアーカイブでご覧いただけます。',
    audienceAction: 'イベントの記録を見る',
    audienceStatus: '開催終了',
    subscribed: <>お申し込みを送信しました<br />イベントの最新情報をお届けしますのでお楽しみに。</>,
    newsletter: 'イベントの最新情報や募集のお知らせをメールでお届けします。',
    emailLabel: 'メールアドレス',
    requiredLabel: '必須',
    emailPlaceholder: 'メールアドレスを入力',
    subscribeAction: '登録する',
    subscribing: '送信中…',
    subscribeError: '送信に失敗しました。接続状態をご確認のうえ、再度お試しください。',
    newsletterPrivacy: 'メールアドレスはGoogleフォーム経由で送信されます。'
  },
  en: {
    sectionSubtitle: 'Explore ways to take part in TEDxWUSHS Youth and receive the latest event updates.',
    optionsHeading: 'Ways to Participate and Stay Updated',
    applicationsUpdate: 'TEDx WUSHS Youth 2026 was successfully held. Thank you for joining and supporting us.',
    teamDescription: '2027 recruitment will take place on our official social media channels.',
    teamAction: 'View Recruitment Status',
    audienceDescription: 'Our 2026 event has concluded. Explore photographs and the event pamphlet in the archive.',
    audienceAction: 'Explore event archives',
    audienceStatus: 'Event concluded',
    subscribed: <>Your subscription request was sent.<br />We look forward to sharing the latest event updates with you.</>,
    newsletter: 'Receive event updates and future application announcements by email.',
    emailLabel: 'Email address',
    requiredLabel: 'required',
    emailPlaceholder: 'Enter your email address',
    subscribeAction: 'Subscribe',
    subscribing: 'Submitting…',
    subscribeError: 'Failed to send. Please check your connection and try again.',
    newsletterPrivacy: 'Your email address is submitted via Google Forms.'
  }
};

// 15秒以内にhidden iframeの応答がなければ送信失敗とみなす
const NEWSLETTER_SUBMIT_TIMEOUT_MS = 15000;

// eslint-disable-next-line react/prop-types
const JoinUs = ({ hideHeader = false }) => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitError, setHasSubmitError] = useState(false);
  const successMessageRef = useRef(null);
  const submissionTimerRef = useRef(null);
  const pendingSubmissionRef = useRef(false);
  const shouldReduceMotion = useReducedMotion();
  const { language } = useLanguage();
  const copy = joinCopy[language];

  useEffect(() => {
    if (isSubmitted) {
      successMessageRef.current?.focus();
    }
  }, [isSubmitted]);

  useEffect(() => () => {
    if (submissionTimerRef.current) {
      clearTimeout(submissionTimerRef.current);
    }
  }, []);

  // フォームはネイティブ送信（hidden iframe宛POST）を維持し、完了判定はiframeのloadで行う
  const handleNewsletterSubmit = () => {
    pendingSubmissionRef.current = true;
    setIsSubmitting(true);
    setHasSubmitError(false);

    if (submissionTimerRef.current) {
      clearTimeout(submissionTimerRef.current);
    }

    submissionTimerRef.current = setTimeout(() => {
      if (!pendingSubmissionRef.current) {
        return;
      }
      pendingSubmissionRef.current = false;
      setIsSubmitting(false);
      setHasSubmitError(true);
    }, NEWSLETTER_SUBMIT_TIMEOUT_MS);
  };

  const handleHiddenIframeLoad = () => {
    // 初期表示時の空のloadイベントは無視する
    if (!pendingSubmissionRef.current) {
      return;
    }
    pendingSubmissionRef.current = false;

    if (submissionTimerRef.current) {
      clearTimeout(submissionTimerRef.current);
      submissionTimerRef.current = null;
    }

    setIsSubmitting(false);
    setIsSubmitted(true);
  };

  const opportunities = [
    {
      title: 'Join the Team',
      icon: <Users size={32} aria-hidden="true" focusable="false" />,
      description: copy.teamDescription,
      link: '/join-us/team',
      action: copy.teamAction,
      status: 'Recruitment Closed',
      closed: true,
      color: '#fff'
    },
    {
      title: 'Event Archives',
      icon: <Ticket size={32} aria-hidden="true" focusable="false" />,
      description: copy.audienceDescription,
      link: '/archives',
      action: copy.audienceAction,
      status: copy.audienceStatus,
      statusLanguage: language,
      color: '#fff'
    }
  ];

  return (
    <section id="contact" className="join-us section-padding">
      <div className="container">
        {hideHeader ? (
          <h2 className="visually-hidden">{copy.optionsHeading}</h2>
        ) : (
          <motion.div
            className="section-header"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="join-tagline" lang="en">Be part of the community</span>
            <h2 className="section-title" lang="en">Join <span className="highlight-red">Us</span></h2>
            <p className="section-subtitle">
              {copy.sectionSubtitle}
            </p>
          </motion.div>
        )}

        <motion.div
          className="recruitment-closed"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <strong lang="en">2026 Applications Update</strong>
          <p>{copy.applicationsUpdate}</p>
        </motion.div>

        <RecruitmentNotice />
        <div className="opportunities-grid">
          {opportunities.map((opt, index) => (
            <motion.div
              key={opt.title}
              className={`opt-card${opt.closed ? ' opt-card--closed' : ''}`}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: shouldReduceMotion ? 0 : index * 0.1 }}
            >
              <div className="opt-icon">
                {opt.icon}
              </div>
              {opt.status && <span className="opt-status" lang={opt.statusLanguage ?? 'en'}>{opt.status}</span>}
              <h3 className="opt-title" lang="en">{opt.title}</h3>
              <p className="opt-description">{opt.description}</p>
              <Link to={opt.link} className="opt-link">
                {opt.action} <ArrowRight size={16} aria-hidden="true" focusable="false" />
              </Link>
            </motion.div>
          ))}
        </div>

        <motion.div
          className="newsletter-box"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="newsletter-content">
            <h3 lang="en">Stay Updated</h3>

            <iframe
              title=""
              aria-hidden="true"
              tabIndex={-1}
              name="hidden_iframe"
              id="hidden_iframe"
              style={{ display: 'none' }}
              onLoad={handleHiddenIframeLoad}
            ></iframe>

            {isSubmitted ? (
              <div
                ref={successMessageRef}
                className="success-message"
                role="status"
                aria-live="polite"
                aria-atomic="true"
                tabIndex={-1}
              >
                <p>{copy.subscribed}</p>
              </div>
            ) : (
              <div>
                <p id="newsletter-description">{copy.newsletter}</p>
                <form
                  className="newsletter-form"
                  action="https://docs.google.com/forms/d/e/1FAIpQLSfKoKsW8Vp7pTeKqUBwMdk0uWhmLXSxv8GaEcdk7dQ_UovhhQ/formResponse"
                  method="post"
                  target="hidden_iframe"
                  onSubmit={handleNewsletterSubmit}
                >
                  <div className="newsletter-field">
                    <label htmlFor="newsletter-email">{copy.emailLabel} ({copy.requiredLabel})</label>
                    <input
                      id="newsletter-email"
                      type="email"
                      name="entry.812128683"
                      aria-invalid={hasSubmitError || undefined}
                      aria-describedby={hasSubmitError ? 'newsletter-error newsletter-description' : 'newsletter-description'}
                      placeholder={copy.emailPlaceholder}
                      autoComplete="email"
                      inputMode="email"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={isSubmitting}
                    aria-busy={isSubmitting || undefined}
                  >
                    {isSubmitting ? copy.subscribing : copy.subscribeAction}
                  </button>
                </form>
                {hasSubmitError && (
                  <p id="newsletter-error" className="newsletter-error" role="alert">
                    {copy.subscribeError}
                  </p>
                )}
                <p className="newsletter-privacy">{copy.newsletterPrivacy}</p>
              </div>
            )}
          </div>
        </motion.div>

      </div>

      <style>{`
        .join-us {
          background-color: var(--ted-black);
          position: relative;
        }

        .join-tagline {
          color: var(--ted-red);
          font-weight: 800;
          letter-spacing: 0.25em;
          text-transform: uppercase;
          font-size: 0.75rem;
          margin-bottom: 1rem;
          display: block;
        }

        .section-header {
          text-align: center;
          margin-bottom: 5rem;
        }

        .section-subtitle {
          color: #aaa;
          max-width: 600px;
          margin: 1.5rem auto 0;
          font-size: 1.1rem;
        }

        .recruitment-closed {
          max-width: 820px;
          margin: -2rem auto 4rem;
          padding: 1.5rem 2rem;
          border: 1px solid rgb(var(--ted-red-rgb) / 0.45);
          border-radius: 12px;
          background: var(--ted-black);
          text-align: center;
        }

        .recruitment-closed strong {
          display: block;
          margin-bottom: 0.5rem;
          color: var(--ted-red);
          font-family: var(--font-heading);
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .recruitment-closed p {
          color: #bbb;
        }

        .opportunities-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 2.5rem;
          margin-bottom: 6rem;
        }

        .opt-card {
          background: var(--ted-dark-gray);
          padding: 3rem 2rem;
          border-radius: 16px;
          text-align: center;
          border: 1px solid rgba(255, 255, 255, 0.05);
          transition: background 0.3s ease, border-color 0.3s ease, transform 0.3s ease;
          will-change: transform, opacity;
        }

        .opt-card:hover {
          transform: translateY(-10px) !important;
          border-color: var(--ted-red);
          background: linear-gradient(145deg, var(--ted-dark-gray), #000);
        }

        .opt-card--closed {
          border-color: rgba(255, 255, 255, 0.12);
        }

        .opt-status {
          display: inline-block;
          margin-bottom: 1rem;
          padding: 0.35rem 0.7rem;
          border: 1px solid rgb(var(--ted-red-rgb) / 0.55);
          border-radius: 999px;
          background: var(--ted-black);
          color: var(--ted-red);
          font-size: 0.7rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .opt-icon {
          margin-bottom: 2rem;
          display: flex;
          justify-content: center;
          color: var(--ted-white);
          transition: color 0.3s ease;
        }

        .opt-card:hover .opt-icon {
          color: var(--ted-red);
        }

        .opt-title {
          font-size: 1.5rem;
          margin-bottom: 1rem;
        }

        .opt-description {
          color: #aaa;
          font-size: 0.95rem;
          line-height: 1.6;
          margin-bottom: 2rem;
        }

        .opt-link {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          min-height: 44px;
          padding: 0.45rem 0.75rem;
          border-radius: 999px;
          background: var(--ted-black);
          color: var(--ted-red);
          font-weight: 700;
          font-size: 0.9rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .newsletter-box {
          background: linear-gradient(135deg, #111, #000);
          border: 1px solid var(--ted-red);
          border-radius: 20px;
          padding: 4rem;
          text-align: center;
        }

        .newsletter-content h3 {
          font-size: 2rem;
          margin-bottom: 1rem;
        }

        .newsletter-content p {
          color: #888;
          margin-bottom: 2.5rem;
        }

        .newsletter-form {
          display: flex;
          align-items: flex-end;
          gap: 1rem;
          max-width: 500px;
          margin: 0 auto;
        }

        .newsletter-field {
          flex: 1;
          min-width: 0;
          text-align: left;
        }

        .newsletter-field label {
          display: block;
          margin-bottom: 0.5rem;
          color: #fff;
          font-size: 0.9rem;
          font-weight: 700;
        }

        .newsletter-form input {
          width: 100%;
          background: #222;
          border: 1px solid #444;
          padding: 1rem 1.5rem;
          border-radius: 8px;
          color: white;
          font-family: inherit;
          font-size: 1rem;
        }

        .newsletter-form input:focus {
          border-color: var(--ted-red);
        }

        .newsletter-form input:focus-visible,
        .btn-primary:focus-visible,
        .opt-link:focus-visible,
        .success-message:focus-visible {
          outline: 3px solid #fff;
          outline-offset: 4px;
        }

        .btn-primary {
          background: var(--ted-red);
          color: white;
          padding: 1rem 2rem;
          border-radius: 8px;
          font-weight: 700;
          text-transform: uppercase;
          transition: var(--transition-smooth);
        }

        .btn-primary:hover {
          background: var(--ted-red);
          transform: scale(1.05);
        }

        .btn-primary:disabled {
          opacity: 0.6;
          cursor: wait;
          transform: none;
        }

        .success-message {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--ted-red);
          border-radius: 8px;
          padding: 2rem;
          margin-top: 1.5rem;
          color: white;
          font-weight: 500;
          line-height: 1.6;
        }

        .newsletter-error {
          color: #ff8a9b;
          font-weight: 700;
          max-width: 500px;
          margin: 1rem auto 0;
        }

        .newsletter-content .newsletter-privacy {
          color: #888;
          font-size: 0.85rem;
          max-width: 500px;
          margin: 1rem auto 0;
        }

        @media (max-width: 1024px) {
          .opportunities-grid {
            grid-template-columns: 1fr;
            gap: 2rem;
          }
          .newsletter-box {
            padding: 2.5rem;
          }
          .newsletter-form {
            flex-direction: column;
            align-items: stretch;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .opt-card,
          .opt-icon,
          .btn-primary {
            transition: none;
          }

          .opt-card:hover,
          .btn-primary:hover {
            transform: none !important;
          }
        }
      `}</style>
    </section>
  );
};

export default JoinUs;
