import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  Bell,
  BellOff,
  BellRing,
  CalendarDays,
  Clock3,
  Cross,
  Download,
  Heart,
  MapPin,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import bgMusic from './assets/sleeping-baby.mp3';
import { invitation, photoSlots } from './data/invitation';
import PhotoFrame from './components/PhotoFrame';
import { initMapLinks } from './utils/mapUtils';
import { initCalendarLinks } from './utils/calendarUtils';
import {
  disableEventNotifications,
  enableEventNotifications,
  isNotificationsEnabled,
  sendEventNotificationNow,
} from './utils/notificationUtils';
import './styles/scroll-invitation.css';

const reveal = {
  hidden: { opacity: 0, y: 34 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
};

function Reveal({ children, className = '' }) {
  return (
    <motion.div
      className={className}
      variants={reveal}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.18 }}
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  const [notifyEnabled, setNotifyEnabled] = React.useState(() => isNotificationsEnabled());
  const [notifyStatus, setNotifyStatus] = React.useState('');
  const [installPrompt, setInstallPrompt] = React.useState(null);
  const [isStandalone, setIsStandalone] = React.useState(false);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const audioRef = React.useRef(null);
  const userPausedRef = React.useRef(false);

  React.useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0.25;

    const tryPlay = () => {
      if (userPausedRef.current || !audio.paused) return;
      audio.volume = 0.25;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            setIsPlaying(true);
            cleanupListeners();
          })
          .catch(() => {
            setIsPlaying(false);
          });
      }
    };

    const handleFirstInteraction = (e) => {
      if (e.target?.closest?.('.music-toggle')) return;
      tryPlay();
    };

    const cleanupListeners = () => {
      audio.removeEventListener('canplay', tryPlay);
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('pointerup', handleFirstInteraction);
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };

    tryPlay();
    audio.addEventListener('canplay', tryPlay);
    window.addEventListener('pointerdown', handleFirstInteraction, { passive: true });
    window.addEventListener('pointerup', handleFirstInteraction, { passive: true });
    window.addEventListener('click', handleFirstInteraction, { passive: true });
    window.addEventListener('touchstart', handleFirstInteraction, { passive: true });
    window.addEventListener('keydown', handleFirstInteraction);

    return () => {
      cleanupListeners();
      audio.pause();
    };
  }, []);

  const handleToggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      userPausedRef.current = false;
      audio.volume = 0.25;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      userPausedRef.current = true;
      audio.pause();
      setIsPlaying(false);
    }
  };

  React.useEffect(() => {
    window.invitation = invitation;
    initMapLinks();
    initCalendarLinks();

    if (isNotificationsEnabled()) {
      enableEventNotifications(invitation, { silent: true });
    }

    const standalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    setIsStandalone(Boolean(standalone));

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    const handleAppInstalled = () => {
      setInstallPrompt(null);
      setIsStandalone(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleToggleNotifications = async () => {
    if (notifyEnabled) {
      const res = await disableEventNotifications();
      setNotifyEnabled(false);
      setNotifyStatus(res.message);
      return;
    }

    const res = await enableEventNotifications(invitation);
    setNotifyEnabled(res.ok);
    setNotifyStatus(res.message);
  };

  const handleSendTestNotification = async () => {
    const res = await sendEventNotificationNow(invitation);
    if (res.ok && !notifyEnabled) {
      setNotifyEnabled(isNotificationsEnabled());
    }
    setNotifyStatus(res.message);
  };

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  return (
    <main className="page">
      <audio ref={audioRef} src={bgMusic} autoPlay loop preload="auto" playsInline />
      <button
        type="button"
        className={`music-toggle ${isPlaying ? 'is-playing' : ''}`}
        onClick={handleToggleMusic}
        aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
        title={isPlaying ? 'Pause music' : 'Play music'}
      >
        {isPlaying ? <Volume2 size={16} /> : <VolumeX size={16} />}
        <span>{isPlaying ? 'Music On' : 'Play Music'}</span>
      </button>
      <header className="topbar">
        <a className="monogram" href="#top">
          {invitation.monogram}
        </a>
        <span>A DAY OF BLESSING</span>
        <a href="#details">THE DETAILS ↘</a>
      </header>

      <section className="hero section" id="top">
        <div className="grain" />
        <motion.p
          className="kicker"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          ✳ &nbsp; A SPECIAL DAY FOR OUR LITTLE ONE
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.35 }}
        >
          Welcome,
          <br />
          <em>little light.</em>
        </motion.h1>
        <motion.p
          className="intro"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          {invitation.intro}
        </motion.p>
        <motion.div
          className="collage"
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.14 } } }}
        >
          {photoSlots.slice(0, 3).map((s, i) => (
            <motion.div key={s.id} className={`collage-piece piece-${i + 1}`} variants={reveal}>
              <PhotoFrame slot={s} priority />
            </motion.div>
          ))}
        </motion.div>
        <motion.div
          className="hero-name"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1 }}
        >
          <span>THE CHRISTENING OF</span>
          <strong>{invitation.babyName}</strong>
        </motion.div>
        <a className="scroll-cue" href="#message">
          SCROLL TO EXPLORE <ArrowDown size={16} />
        </a>
      </section>

      <section className="message section" id="message">
        <Reveal className="eyebrow">
          <span>01</span>
          <i />A LITTLE MIRACLE
        </Reveal>
        <Reveal>
          <p className="quote">“Every good and perfect gift is from above.”</p>
        </Reveal>
        <Reveal>
          <p className="script">A precious new chapter begins.</p>
        </Reveal>
        <Reveal>
          <div className="ornament">
            <Cross size={18} />
          </div>
        </Reveal>
        <Reveal>
          <p className="body-copy">
            With grateful hearts, we invite you to witness and celebrate the christening of our
            beloved little one.
          </p>
        </Reveal>
        <Reveal>
          <div className="name-lockup">
            <span>OUR LITTLE BLESSING</span>
            <strong>{invitation.babyName}</strong>
            <em>surrounded by love</em>
          </div>
        </Reveal>
      </section>

      <section className="portrait section">
        <Reveal className="eyebrow">
          <span>02</span>
          <i />A MOMENT TO TREASURE
        </Reveal>
        <Reveal className="portrait-frame">
          <PhotoFrame slot={photoSlots[3]} />
        </Reveal>
        <Reveal>
          <p className="caption">A day filled with faith, family, and forever memories.</p>
        </Reveal>
        <span className="star star-left">✳</span>
        <span className="star star-right">✧</span>
      </section>

      <section className="details section" id="details">
        <Reveal className="eyebrow">
          <span>03</span>
          <i />SAVE THE DATE
        </Reveal>
        <Reveal>
          <h2>
            Join us for
            <br />
            <em>a beautiful beginning.</em>
          </h2>
        </Reveal>
        <div className="detail-list">
          <Reveal>
            <div className="detail-row">
              <span className="detail-icon">
                <CalendarDays />
              </span>
              <div>
                <small>THE DAY</small>
                <strong>{invitation.date}</strong>
                <a href="javascript:void(0)" className="calendar-link" title="Add to Calendar">
                  <CalendarDays size={12} />
                </a>
              </div>
            </div>
          </Reveal>
          <Reveal>
            <div className="detail-row">
              <span className="detail-icon">
                <Clock3 />
              </span>
              <div>
                <small>THE TIME</small>
                <strong>{invitation.time}</strong>
              </div>
            </div>
          </Reveal>
          <Reveal>
            <div className="detail-row">
              <span className="detail-icon">
                <MapPin />
              </span>
              <div>
                <small>THE PLACE</small>
                <strong>{invitation.venue}</strong>
                <p>{invitation.address}</p>
                <a href="javascript:void(0)" className="map-link" title="View on Map">
                  <MapPin size={12} />
                </a>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal>
          <div className="pwa-actions">
            <button
              type="button"
              className={`pwa-btn ${notifyEnabled ? 'pwa-btn-active' : ''}`}
              onClick={handleToggleNotifications}
            >
              {notifyEnabled ? <BellOff size={15} /> : <Bell size={15} />}
              {notifyEnabled ? 'Reminders Enabled' : 'Notify Me for Event'}
            </button>

            <button
              type="button"
              className="pwa-btn pwa-btn-secondary"
              onClick={handleSendTestNotification}
            >
              <BellRing size={15} />
              Send Event Alert Now
            </button>

            {installPrompt && !isStandalone && (
              <button
                type="button"
                className="pwa-btn pwa-btn-install"
                onClick={handleInstallApp}
              >
                <Download size={15} />
                Install App
              </button>
            )}
          </div>
          {notifyStatus && <p className="pwa-status">{notifyStatus}</p>}
        </Reveal>

        <Reveal>
          <p className="detail-note">
            <Sparkles size={17} /> It would mean so much to have you with us.
          </p>
        </Reveal>
      </section>

      <section className="closing section">
        <Reveal>
          <div className="closing-ornament">
            ✳ <i /> ✳
          </div>
        </Reveal>
        <Reveal>
          <p className="overline">A LITTLE PRAYER, A LOT OF LOVE</p>
        </Reveal>
        <Reveal>
          <h2>{invitation.closing}</h2>
        </Reveal>
        <Reveal>
          <p className="closing-copy">{invitation.closingNote}</p>
        </Reveal>
        <Reveal>
          <p className="signoff">
            <Heart size={17} />
            {invitation.parents}
          </p>
        </Reveal>
        <Reveal>
          <a className="back-top" href="#top">
            BACK TO THE TOP ↑
          </a>
        </Reveal>
        <footer>
          <b>{invitation.monogram}</b>
          <span>MADE WITH LOVE</span>
        </footer>
      </section>
    </main>
  );
}
