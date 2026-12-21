import React from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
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
import {
  CelestialGrid,
  ClosingAura,
  HeroCelestialArch,
  KineticText,
  MaskReveal,
  SacredOrnament,
  ScrollProgressBar,
  SectionEyebrow,
} from './components/MotionPrimitives';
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
  hidden: { opacity: 0, y: 34, scale: 0.96 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function App() {
  const [notifyEnabled, setNotifyEnabled] = React.useState(() => isNotificationsEnabled());
  const [notifyStatus, setNotifyStatus] = React.useState('');
  const [installPrompt, setInstallPrompt] = React.useState(null);
  const [isStandalone, setIsStandalone] = React.useState(false);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const audioRef = React.useRef(null);
  const userPausedRef = React.useRef(false);

  // Scroll-scrubbed section refs
  const heroRef = React.useRef(null);
  const messageRef = React.useRef(null);
  const portraitRef = React.useRef(null);
  const detailsListRef = React.useRef(null);

  // Hero scroll choreography (collage fan-out + title parallax)
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothHero = useSpring(heroProgress, { stiffness: 120, damping: 24 });
  const heroTextY = useTransform(smoothHero, [0, 1], [0, -56]);
  const heroTextOpacity = useTransform(smoothHero, [0, 0.72], [1, 0]);
  const piece1X = useTransform(smoothHero, [0, 1], [0, -52]);
  const piece1Y = useTransform(smoothHero, [0, 1], [0, -38]);
  const piece1Rot = useTransform(smoothHero, [0, 1], [-8, -16]);
  const piece2Y = useTransform(smoothHero, [0, 1], [0, -82]);
  const piece2Scale = useTransform(smoothHero, [0, 1], [1, 1.05]);
  const piece3X = useTransform(smoothHero, [0, 1], [0, 52]);
  const piece3Y = useTransform(smoothHero, [0, 1], [0, -34]);
  const piece3Rot = useTransform(smoothHero, [0, 1], [8, 16]);

  // Message section name lockup subtle scroll float
  const { scrollYProgress: messageProgress } = useScroll({
    target: messageRef,
    offset: ['start end', 'end start'],
  });
  const nameFloatY = useTransform(messageProgress, [0, 1], [28, -28]);
  const nameScale = useTransform(messageProgress, [0.15, 0.5, 0.85], [0.95, 1.03, 0.98]);

  // Portrait 3D perspective & orbiting celestial stars
  const { scrollYProgress: portraitProgress } = useScroll({
    target: portraitRef,
    offset: ['start end', 'end start'],
  });
  const smoothPortrait = useSpring(portraitProgress, { stiffness: 110, damping: 24 });
  const portraitRotateX = useTransform(smoothPortrait, [0, 0.48, 1], [18, 0, -8]);
  const portraitRotateZ = useTransform(smoothPortrait, [0, 0.5, 1], [-3, 2, 4]);
  const portraitScale = useTransform(smoothPortrait, [0, 0.45, 1], [0.9, 1, 0.97]);
  const portraitY = useTransform(smoothPortrait, [0, 1], [46, -34]);
  const starLeftY = useTransform(smoothPortrait, [0, 1], [70, -80]);
  const starLeftRot = useTransform(smoothPortrait, [0, 1], [-25, 45]);
  const starRightY = useTransform(smoothPortrait, [0, 1], [-50, 75]);
  const starRightRot = useTransform(smoothPortrait, [0, 1], [20, -50]);

  // Details vertical timeline rail
  const { scrollYProgress: detailsProgress } = useScroll({
    target: detailsListRef,
    offset: ['start 80%', 'end 62%'],
  });
  const timelineScaleY = useSpring(detailsProgress, { stiffness: 130, damping: 25 });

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

  const pieceMotionStyles = [
    { x: piece1X, y: piece1Y, rotate: piece1Rot },
    { y: piece2Y, scale: piece2Scale },
    { x: piece3X, y: piece3Y, rotate: piece3Rot },
  ];

  return (
    <main className="page">
      <ScrollProgressBar />
      <audio ref={audioRef} src={bgMusic} autoPlay loop preload="auto" playsInline />
      <motion.button
        type="button"
        className={`music-toggle ${isPlaying ? 'is-playing' : ''}`}
        onClick={handleToggleMusic}
        aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
        title={isPlaying ? 'Pause music' : 'Play music'}
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
      >
        {isPlaying ? <Volume2 size={16} /> : <VolumeX size={16} />}
        <span>{isPlaying ? 'Music On' : 'Play Music'}</span>
      </motion.button>

      <motion.header
        className="topbar"
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <a className="monogram" href="#top">
          {invitation.monogram}
        </a>
        <span>A DAY OF BLESSING</span>
        <a href="#details">THE DETAILS ↘</a>
      </motion.header>

      <section ref={heroRef} className="hero section" id="top">
        <div className="grain" />
        <CelestialGrid />
        <HeroCelestialArch />

        <motion.div
          className="hero-heading-group"
          style={{ y: heroTextY, opacity: heroTextOpacity }}
        >
          <motion.p
            className="kicker"
            initial={{ opacity: 0, y: -12, letterSpacing: '0.32em' }}
            animate={{ opacity: 1, y: 0, letterSpacing: '0.2em' }}
            transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            ✳ &nbsp; A SPECIAL DAY FOR OUR LITTLE ONE
          </motion.p>

          <h1>
            <KineticText text="Welcome," delay={200} staggerMs={36} />
            <br />
            <em>
              <KineticText text="little light." delay={460} staggerMs={32} />
            </em>
          </h1>

          <motion.p
            className="intro"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.82, ease: [0.22, 1, 0.36, 1] }}
          >
            {invitation.intro}
          </motion.p>
        </motion.div>

        <motion.div
          className="collage"
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.16, delayChildren: 0.45 } } }}
        >
          {photoSlots.slice(0, 3).map((s, i) => (
            <motion.div
              key={s.id}
              className={`collage-piece piece-${i + 1}`}
              variants={reveal}
              style={pieceMotionStyles[i]}
            >
              <PhotoFrame slot={s} priority />
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          className="hero-name"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 1.05, ease: [0.22, 1, 0.36, 1] }}
        >
          <span>THE CHRISTENING OF</span>
          <KineticText text={invitation.babyName} as="strong" delay={1120} staggerMs={42} />
        </motion.div>

        <motion.a
          className="scroll-cue"
          href="#message"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.45, duration: 0.7 }}
          whileHover={{ y: 2 }}
        >
          SCROLL TO EXPLORE <ArrowDown size={16} />
        </motion.a>
      </section>

      <section ref={messageRef} className="message section" id="message">
        <SectionEyebrow number="01" label="A LITTLE MIRACLE" />

        <div className="quote-wrap">
          <KineticText
            text="“Every good and perfect gift is from above.”"
            as="p"
            className="quote"
            mode="words"
            staggerMs={55}
            inView
          />
        </div>

        <MaskReveal delay={0.12}>
          <p className="script">A precious new chapter begins.</p>
        </MaskReveal>

        <SacredOrnament>
          <Cross size={18} />
        </SacredOrnament>

        <MaskReveal delay={0.16}>
          <p className="body-copy">
            With grateful hearts, we invite you to witness and celebrate the christening of our
            beloved little one.
          </p>
        </MaskReveal>

        <motion.div className="name-lockup" style={{ y: nameFloatY, scale: nameScale }}>
          <span>OUR LITTLE BLESSING</span>
          <KineticText
            text={invitation.babyName}
            as="strong"
            mode="chars"
            staggerMs={42}
            inView
          />
          <em>surrounded by love</em>
        </motion.div>
      </section>

      <section ref={portraitRef} className="portrait section">
        <SectionEyebrow number="02" label="A MOMENT TO TREASURE" />

        <div className="portrait-stage">
          <motion.div
            className="portrait-frame"
            style={{
              rotateX: portraitRotateX,
              rotateZ: portraitRotateZ,
              scale: portraitScale,
              y: portraitY,
            }}
          >
            <PhotoFrame slot={photoSlots[3]} />
          </motion.div>
        </div>

        <MaskReveal delay={0.1}>
          <p className="caption">A day filled with faith, family, and forever memories.</p>
        </MaskReveal>

        <motion.span
          className="star star-left"
          style={{ y: starLeftY, rotate: starLeftRot }}
          aria-hidden="true"
        >
          ✳
        </motion.span>
        <motion.span
          className="star star-right"
          style={{ y: starRightY, rotate: starRightRot }}
          aria-hidden="true"
        >
          ✧
        </motion.span>
      </section>

      <section className="details section" id="details">
        <SectionEyebrow number="03" label="SAVE THE DATE" />

        <h2>
          <KineticText text="Join us for" mode="words" staggerMs={70} inView />
          <br />
          <em>
            <KineticText text="a beautiful beginning." mode="words" delay={180} staggerMs={65} inView />
          </em>
        </h2>

        <div ref={detailsListRef} className="detail-list">
          <motion.div
            className="detail-timeline-rail"
            style={{ scaleY: timelineScaleY }}
            aria-hidden="true"
          />

          <motion.div
            className="detail-row"
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.span
              className="detail-icon"
              whileHover={{ scale: 1.1, rotate: 6 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            >
              <CalendarDays />
            </motion.span>
            <div>
              <small>THE DAY</small>
              <strong>{invitation.date}</strong>
              <a
                href="#calendar"
                className="calendar-link"
                title="Add to Calendar"
                onClick={(e) => e.preventDefault()}
              >
                <CalendarDays size={12} />
                <span>SAVE THE DATE</span>
              </a>
            </div>
          </motion.div>

          <motion.div
            className="detail-row"
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.span
              className="detail-icon"
              whileHover={{ scale: 1.1, rotate: -6 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            >
              <Clock3 />
            </motion.span>
            <div>
              <small>THE TIME</small>
              <strong>{invitation.time}</strong>
            </div>
          </motion.div>

          <motion.div
            className="detail-row"
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.span
              className="detail-icon"
              whileHover={{ scale: 1.1, rotate: 6 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            >
              <MapPin />
            </motion.span>
            <div>
              <small>THE PLACE</small>
              <strong>{invitation.venue}</strong>
              <p>{invitation.address}</p>
              <a
                href="#map"
                className="map-link"
                title="View on Map"
                onClick={(e) => e.preventDefault()}
              >
                <MapPin size={12} />
                <span>DISPLAY LOCATION</span>
              </a>
            </div>
          </motion.div>
        </div>

        <MaskReveal delay={0.12}>
          <div className="pwa-actions">
            <motion.button
              type="button"
              className={`pwa-btn ${notifyEnabled ? 'pwa-btn-active' : ''}`}
              onClick={handleToggleNotifications}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
            >
              {notifyEnabled ? <BellOff size={15} /> : <Bell size={15} />}
              {notifyEnabled ? 'Reminders Enabled' : 'Notify Me for Event'}
            </motion.button>

            <motion.button
              type="button"
              className="pwa-btn pwa-btn-secondary"
              onClick={handleSendTestNotification}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
            >
              <BellRing size={15} />
              Send Event Alert Now
            </motion.button>

            {installPrompt && !isStandalone && (
              <motion.button
                type="button"
                className="pwa-btn pwa-btn-install"
                onClick={handleInstallApp}
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
              >
                <Download size={15} />
                Install App
              </motion.button>
            )}
          </div>
          {notifyStatus && <p className="pwa-status">{notifyStatus}</p>}
        </MaskReveal>

        <MaskReveal delay={0.18}>
          <p className="detail-note">
            <Sparkles size={17} /> It would mean so much to have you with us.
          </p>
        </MaskReveal>
      </section>

      <section className="closing section">
        <ClosingAura />

        <MaskReveal>
          <div className="closing-ornament">
            ✳ <i /> ✳
          </div>
        </MaskReveal>

        <MaskReveal delay={0.08}>
          <p className="overline">A LITTLE PRAYER, A LOT OF LOVE</p>
        </MaskReveal>

        <h2>
          <KineticText text={invitation.closing} mode="words" staggerMs={65} inView />
        </h2>

        <MaskReveal delay={0.14}>
          <p className="closing-copy">{invitation.closingNote}</p>
        </MaskReveal>

        <MaskReveal delay={0.2}>
          <p className="signoff">
            <motion.span
              className="heart-pulse"
              animate={{ scale: [1, 1.22, 1] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Heart size={17} />
            </motion.span>
            {invitation.parents}
          </p>
        </MaskReveal>

        <MaskReveal delay={0.24}>
          <motion.a
            className="back-top"
            href="#top"
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.96 }}
          >
            BACK TO THE TOP ↑
          </motion.a>
        </MaskReveal>

        <footer>
          <b>{invitation.monogram}</b>
          <span className="footer-credit">
            <span>MADE WITH LOVE</span>
            <a
              href="https://www.facebook.com/parakapeako"
              target="_blank"
              rel="noopener noreferrer"
            >
              tito_avin
            </a>
          </span>
        </footer>
      </section>
    </main>
  );
}
