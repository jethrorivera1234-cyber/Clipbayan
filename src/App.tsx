import { useEffect, useMemo, useState } from 'react';
import { auth } from '@appdeploy/client';
import { api } from '@appdeploy/client';
import {
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  Bookmark,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  CircleHelp,
  Clapperboard,
  Clock3,
  Compass,
  Flame,
  Globe2,
  LayoutDashboard,
  LogIn,
  Menu,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Upload,
  Wallet,
  X,
} from 'lucide-react';

type Campaign = {
  id: string;
  title: string;
  brand: string;
  category: string;
  rate: number;
  budget: number;
  views: string;
  description: string;
  platform: string;
  accent: string;
  featured?: boolean;
};
type User = { userId: string; name?: string; email?: string };
type Application = {
  id: string;
  campaignId: string;
  campaignTitle: string;
  status: string;
  createdAt: string;
};
type Submission = {
  id: string;
  campaignId: string;
  campaignTitle: string;
  link: string;
  status: string;
  createdAt: string;
};

const fallbackCampaigns: Campaign[] = [
  {
    id: 'cb-101',
    title: 'Turn podcast moments into viral clips',
    brand: 'The Local Mic',
    category: 'Podcast',
    rate: 450,
    budget: 25000,
    views: '1.2M',
    description:
      'Find the funniest, most useful moments from Filipino founder and creator conversations.',
    platform: 'TikTok · Reels · Shorts',
    accent: 'mint',
    featured: true,
  },
  {
    id: 'cb-102',
    title: 'Show the best of Filipino street food',
    brand: 'Kain Tayo PH',
    category: 'Food & Lifestyle',
    rate: 320,
    budget: 18000,
    views: '850K',
    description:
      'Cut mouth-watering food discoveries into short, story-first videos.',
    platform: 'TikTok · Reels',
    accent: 'peach',
  },
  {
    id: 'cb-103',
    title: 'Gaming highlights that hit different',
    brand: 'GG Pilipinas',
    category: 'Gaming',
    rate: 500,
    budget: 30000,
    views: '2.4M',
    description:
      'Clip clutch plays, funny reactions, and community moments from local gaming streams.',
    platform: 'TikTok · Shorts',
    accent: 'lilac',
  },
  {
    id: 'cb-104',
    title: 'Make money lessons easy to watch',
    brand: 'Peso Sense',
    category: 'Education',
    rate: 380,
    budget: 15000,
    views: '640K',
    description:
      'Turn practical money conversations into clear, engaging short videos.',
    platform: 'Reels · Shorts',
    accent: 'blue',
  },
  {
    id: 'cb-105',
    title: 'Travel gems around the islands',
    brand: 'Lakbay Stories',
    category: 'Travel',
    rate: 350,
    budget: 22000,
    views: '970K',
    description:
      'Give hidden Philippine destinations a second life through vertical clips.',
    platform: 'TikTok · Reels · Shorts',
    accent: 'peach',
  },
  {
    id: 'cb-106',
    title: 'Creator tools, tested in real life',
    brand: 'Gawa Digital',
    category: 'Technology',
    rate: 420,
    budget: 20000,
    views: '1.1M',
    description:
      'Make useful creator-tech tips quick, visual, and easy to share.',
    platform: 'Shorts · Reels',
    accent: 'mint',
  },
];

const peso = (value: number) => '₱' + value.toLocaleString('en-PH');
const categories = [
  'All campaigns',
  'Podcast',
  'Food & Lifestyle',
  'Gaming',
  'Education',
  'Travel',
  'Technology',
];

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [campaigns, setCampaigns] = useState<Campaign[]>(fallbackCampaigns);
  const [applications, setApplications] = useState<Application[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [activeTab, setActiveTab] = useState('Discover');
  const [category, setCategory] = useState('All campaigns');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Campaign | null>(null);
  const [showSubmit, setShowSubmit] = useState(false);
  const [clipLink, setClipLink] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [brandOpen, setBrandOpen] = useState(false);
  const [brandName, setBrandName] = useState('');
  const [brandEmail, setBrandEmail] = useState('');
  const [brandBrief, setBrandBrief] = useState('');

  useEffect(() => {
    let live = true;
    auth
      .getUser()
      .then(async restored => {
        if (!live) return;
        setUser(
          restored
            ? {
                userId: restored.userId,
                name: restored.name,
                email: restored.email,
              }
            : null
        );
        setAuthReady(true);
        try {
          const result = await api.get('/api/campaigns');
          if (
            live &&
            Array.isArray(result.data.campaigns) &&
            result.data.campaigns.length
          )
            setCampaigns(result.data.campaigns);
        } catch {
          /* curated sample campaigns keep the marketplace useful during setup */
        }
      })
      .catch(() => {
        if (live) setAuthReady(true);
      });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setApplications([]);
      setSubmissions([]);
      return;
    }
    let live = true;
    api
      .get('/api/dashboard')
      .then(({ data }) => {
        if (!live) return;
        setApplications(data.applications || []);
        setSubmissions(data.submissions || []);
      })
      .catch(() =>
        setNotice(
          'Could not load your dashboard. Please refresh and try again.'
        )
      );
    return () => {
      live = false;
    };
  }, [user]);

  const filtered = useMemo(
    () =>
      campaigns.filter(
        c =>
          (category === 'All campaigns' || c.category === category) &&
          (c.title + ' ' + c.brand + ' ' + c.description)
            .toLowerCase()
            .includes(search.toLowerCase())
      ),
    [campaigns, category, search]
  );

  const signIn = async () => {
    setNotice('');
    try {
      await auth.signInWithRedirect();
    } catch (e) {
      setNotice(
        e instanceof Error
          ? e.message
          : 'Sign in could not start. Please try again.'
      );
    }
  };
  const signOut = async () => {
    await auth.signOut();
    setUser(null);
    setActiveTab('Discover');
  };
  const apply = async (campaign: Campaign) => {
    if (!user) {
      await signIn();
      return;
    }
    setBusy(true);
    setNotice('');
    try {
      const { data } = await api.post('/api/applications', {
        campaignId: campaign.id,
        campaignTitle: campaign.title,
        brand: campaign.brand,
      });
      setApplications(old => [data.application, ...old]);
      setNotice(
        'Application sent. The campaign team can now review your profile.'
      );
      setSelected(null);
    } catch (e) {
      setNotice(
        e instanceof Error ? e.message : 'Application could not be sent.'
      );
    } finally {
      setBusy(false);
    }
  };
  const submitClip = async () => {
    if (!selected || !clipLink.trim()) return;
    if (!/^https?:\/\//i.test(clipLink.trim())) {
      setNotice(
        'Please enter a valid public video URL beginning with https://'
      );
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.post('/api/submissions', {
        campaignId: selected.id,
        campaignTitle: selected.title,
        link: clipLink.trim(),
      });
      setSubmissions(old => [data.submission, ...old]);
      setClipLink('');
      setShowSubmit(false);
      setNotice('Clip submitted for review.');
    } catch (e) {
      setNotice(
        e instanceof Error ? e.message : 'Clip could not be submitted.'
      );
    } finally {
      setBusy(false);
    }
  };
  const sendBrandRequest = async () => {
    if (!brandName.trim() || !brandEmail.includes('@') || !brandBrief.trim()) {
      setNotice(
        'Please complete your brand name, valid email, and campaign brief.'
      );
      return;
    }
    setBusy(true);
    try {
      await api.post('/api/brand-requests', {
        brandName: brandName.trim(),
        email: brandEmail.trim(),
        brief: brandBrief.trim(),
      });
      setNotice(
        'Thanks! Your campaign request has been received. Our team will review it.'
      );
      setBrandOpen(false);
      setBrandName('');
      setBrandEmail('');
      setBrandBrief('');
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Request could not be sent.');
    } finally {
      setBusy(false);
    }
  };

  const navItems = [
    { name: 'Discover', icon: Compass },
    { name: 'My dashboard', icon: LayoutDashboard },
    { name: 'How it works', icon: CircleHelp },
  ];
  const go = (name: string) => {
    setActiveTab(name);
    setMobileMenu(false);
  };

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="brand" href="#top" onClick={() => go('Discover')}>
          <span className="brand-mark">
            <Clapperboard size={19} />
          </span>
          <span>
            clip<span className="brand-accent">bayan</span>
            <small>THE CLIPPING MARKETPLACE</small>
          </span>
        </a>
        <nav className="desktop-nav">
          {navItems.map(item => (
            <button
              key={item.name}
              className={
                activeTab === item.name ? 'nav-link active' : 'nav-link'
              }
              onClick={() => go(item.name)}
            >
              <item.icon size={16} />
              {item.name}
            </button>
          ))}
        </nav>
        <div className="top-actions">
          <button className="brand-link" onClick={() => setBrandOpen(true)}>
            For brands <ArrowUpRight size={15} />
          </button>
          {user ? (
            <button className="user-pill" onClick={signOut}>
              <span className="avatar">
                {(user.name || user.email || 'C').slice(0, 1).toUpperCase()}
              </span>
              <span>{user.name?.split(' ')[0] || 'My account'}</span>
              <ChevronDown size={14} />
            </button>
          ) : (
            <button className="sign-in" onClick={signIn} disabled={!authReady}>
              <LogIn size={16} /> Sign in
            </button>
          )}
          <button
            className="menu-toggle"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle menu"
          >
            {mobileMenu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      {mobileMenu && (
        <div className="mobile-nav">
          {navItems.map(item => (
            <button key={item.name} onClick={() => go(item.name)}>
              <item.icon size={17} />
              {item.name}
            </button>
          ))}
          <button
            onClick={() => {
              setBrandOpen(true);
              setMobileMenu(false);
            }}
          >
            For brands <ArrowUpRight size={15} />
          </button>
        </div>
      )}

      {notice && (
        <div className="notice" role="status">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      )}

      {activeTab === 'Discover' && (
        <>
          <section className="hero" id="top">
            <div className="hero-copy">
              <div className="eyebrow">
                <span className="live-dot" /> MADE FOR THE NEXT WAVE OF FILIPINO
                CREATORS
              </div>
              <h1>
                Your edit.
                <br />
                <em>Your audience.</em>
                <br />
                Your earnings.
              </h1>
              <p className="hero-lede">
                Get paid to turn great content into scroll-stopping clips. Find
                campaigns, make your cut, and grow with the creator economy in
                the Philippines.
              </p>
              <div className="hero-actions">
                <button
                  className="primary-btn"
                  onClick={() => (user ? go('Discover') : signIn())}
                >
                  Start clipping <ArrowUpRight size={17} />
                </button>
                <button className="text-btn" onClick={() => go('How it works')}>
                  <Play size={15} fill="currentColor" /> See how it works
                </button>
              </div>
              <div className="hero-proof">
                <div className="proof-avatars">
                  <span>J</span>
                  <span>M</span>
                  <span>A</span>
                  <span>+</span>
                </div>
                <span>Built for Filipino storytellers, editors & creators</span>
              </div>
            </div>
            <div className="hero-art">
              <div className="art-orbit orbit-one" />
              <div className="art-orbit orbit-two" />
              <div className="floating-tag tag-top">
                <Sparkles size={14} /> CREATOR ECONOMY, LOCAL EDITION
              </div>
              <div className="phone-card">
                <div className="phone-top">
                  <span className="phone-dot" />
                  <span>CLIP PERFORMANCE</span>
                  <span>•••</span>
                </div>
                <div className="video-preview">
                  <div className="video-gradient">
                    <span className="video-play">
                      <Play size={22} fill="currentColor" />
                    </span>
                    <span className="video-caption">
                      THE MOMENT
                      <br />
                      EVERYONE SHARED.
                    </span>
                  </div>
                  <div className="video-meta">
                    <span>@thelocalmic</span>
                    <span>00:28</span>
                  </div>
                </div>
                <div className="performance-row">
                  <div>
                    <small>VIEWS</small>
                    <strong>128.4K</strong>
                  </div>
                  <div>
                    <small>ENGAGEMENT</small>
                    <strong>8.7%</strong>
                  </div>
                  <div>
                    <small>REWARD</small>
                    <strong className="reward">₱1,250</strong>
                  </div>
                </div>
                <div className="progress-track">
                  <span />
                </div>
                <div className="phone-foot">
                  <span>
                    <TrendingUp size={14} /> CLIP IS TAKING OFF
                  </span>
                  <BadgeCheck size={16} />
                </div>
              </div>
              <div className="floating-tag tag-bottom">
                <span className="peso-symbol">₱</span>
                <span>
                  <b>Made in PH.</b>
                  <small>Built for local talent.</small>
                </span>
              </div>
              <div className="art-spark spark-a">✳</div>
              <div className="art-spark spark-b">✳</div>
            </div>
          </section>

          <section className="stats-strip">
            <div>
              <strong>₱ PHP</strong>
              <span>Local-first payouts</span>
            </div>
            <div>
              <strong>3 platforms</strong>
              <span>TikTok, Reels & Shorts</span>
            </div>
            <div>
              <strong>Open to all</strong>
              <span>Creators across the Philippines</span>
            </div>
            <div>
              <strong>Start free</strong>
              <span>Browse campaigns anytime</span>
            </div>
          </section>

          <main className="market-section">
            <div className="section-heading">
              <div>
                <div className="eyebrow dark">
                  <Flame size={14} /> THE MARKETPLACE
                </div>
                <h2>
                  Find your next <em>campaign.</em>
                </h2>
                <p>
                  Pick a brief that fits your style. Make clips people want to
                  watch.
                </p>
              </div>
              <span className="campaign-count">
                {campaigns.length} CAMPAIGNS
              </span>
            </div>
            <div className="market-controls">
              <div className="search-box">
                <Search size={17} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search campaigns, brands, or topics..."
                />
              </div>
              <div className="category-select">
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                >
                  {categories.map(c => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <ChevronDown size={15} />
              </div>
            </div>
            <div className="campaign-grid">
              {filtered.map((campaign, index) => (
                <article
                  className="campaign-card"
                  key={campaign.id}
                  style={{ animationDelay: index * 55 + 'ms' }}
                >
                  <div className={'campaign-cover ' + campaign.accent}>
                    <div className="cover-top">
                      <span className="brand-avatar">
                        {campaign.brand.slice(0, 1)}
                      </span>
                      <span className="cover-category">
                        {campaign.category}
                      </span>
                    </div>
                    <div className="cover-graphic">
                      <span className="graphic-ring" />
                      <span className="graphic-word">
                        {campaign.category === 'Gaming'
                          ? 'GG'
                          : campaign.category === 'Food & Lifestyle'
                            ? 'SARAP'
                            : campaign.category === 'Travel'
                              ? 'LAKBAY'
                              : campaign.category === 'Education'
                                ? 'LEARN'
                                : campaign.category === 'Technology'
                                  ? 'CREATE'
                                  : 'TALK'}
                      </span>
                      <span className="graphic-play">
                        <Play size={18} fill="currentColor" />
                      </span>
                    </div>
                    {campaign.featured && (
                      <span className="featured-tag">
                        <Sparkles size={12} /> FEATURED
                      </span>
                    )}
                  </div>
                  <div className="campaign-body">
                    <div className="campaign-brand">
                      {campaign.brand} <BadgeCheck size={13} />
                    </div>
                    <h3>{campaign.title}</h3>
                    <p>{campaign.description}</p>
                    <div className="campaign-meta">
                      <span>
                        <Globe2 size={13} />
                        {campaign.platform}
                      </span>
                      <span>
                        <TrendingUp size={13} />
                        {campaign.views} views
                      </span>
                    </div>
                    <div className="campaign-bottom">
                      <div>
                        <small>REWARD PER APPROVED CLIP</small>
                        <strong>
                          {peso(campaign.rate)}
                          <small> / clip</small>
                        </strong>
                      </div>
                      <button
                        className="apply-btn"
                        onClick={() => setSelected(campaign)}
                      >
                        View brief <ArrowUpRight size={15} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            {filtered.length === 0 && (
              <div className="empty-state">
                <Search size={26} />
                <h3>No campaigns found</h3>
                <p>Try a different keyword or category.</p>
              </div>
            )}
          </main>
          <section className="bottom-cta">
            <div>
              <div className="eyebrow">
                <Sparkles size={14} /> HAVE A CREATOR CAMPAIGN?
              </div>
              <h2>
                Bring your content
                <br />
                to the <em>whole country.</em>
              </h2>
              <p>
                Partner with Filipino clippers and turn your best moments into
                more reach.
              </p>
            </div>
            <button className="light-btn" onClick={() => setBrandOpen(true)}>
              Launch a campaign <ArrowUpRight size={17} />
            </button>
          </section>
        </>
      )}

      {activeTab === 'My dashboard' && (
        <main className="dashboard-page">
          <div className="eyebrow dark">
            <LayoutDashboard size={14} /> YOUR WORKSPACE
          </div>
          <h1 className="page-title">
            Your creator <em>dashboard.</em>
          </h1>
          {!user ? (
            <div className="login-panel">
              <Wallet size={30} />
              <h2>Your next payout starts here.</h2>
              <p>
                Sign in to see your campaign applications, clip submissions, and
                earnings progress.
              </p>
              <button className="primary-btn" onClick={signIn}>
                Sign in to continue <ArrowUpRight size={16} />
              </button>
            </div>
          ) : (
            <>
              <div className="dash-welcome">
                <div>
                  <span>WELCOME BACK</span>
                  <h2>{user.name || user.email || 'Creator'}</h2>
                  <p>Keep creating. Your next great clip is one upload away.</p>
                </div>
                <button className="primary-btn" onClick={() => go('Discover')}>
                  Explore campaigns <ArrowUpRight size={16} />
                </button>
              </div>
              <div className="dash-stats">
                <div>
                  <span>APPLICATIONS</span>
                  <strong>{applications.length}</strong>
                  <small>Campaigns you've joined</small>
                </div>
                <div>
                  <span>CLIPS SUBMITTED</span>
                  <strong>{submissions.length}</strong>
                  <small>Waiting for review or approved</small>
                </div>
                <div>
                  <span>APPROVED REWARDS</span>
                  <strong>
                    {peso(
                      submissions
                        .filter(s => s.status === 'approved')
                        .reduce(sum => sum, 0)
                    )}
                  </strong>
                  <small>Rewards tracked after approval</small>
                </div>
              </div>
              <div className="dash-columns">
                <section className="dash-panel">
                  <div className="panel-heading">
                    <h3>Your applications</h3>
                    <span>{applications.length} TOTAL</span>
                  </div>
                  {applications.length === 0 ? (
                    <div className="panel-empty">
                      <BriefcaseBusiness size={24} />
                      <p>No applications yet.</p>
                      <button onClick={() => go('Discover')}>
                        Browse campaigns <ArrowUpRight size={14} />
                      </button>
                    </div>
                  ) : (
                    applications.map(a => (
                      <div className="activity-row" key={a.id}>
                        <span className="activity-icon">
                          <BriefcaseBusiness size={16} />
                        </span>
                        <div>
                          <b>{a.campaignTitle}</b>
                          <small>
                            Applied{' '}
                            {new Date(a.createdAt).toLocaleDateString('en-PH')}
                          </small>
                        </div>
                        <span className={'status ' + a.status}>{a.status}</span>
                      </div>
                    ))
                  )}
                </section>
                <section className="dash-panel">
                  <div className="panel-heading">
                    <h3>Clip submissions</h3>
                    <span>{submissions.length} TOTAL</span>
                  </div>
                  {submissions.length === 0 ? (
                    <div className="panel-empty">
                      <Upload size={24} />
                      <p>Your clips will show up here.</p>
                      <button onClick={() => go('Discover')}>
                        Find a campaign <ArrowUpRight size={14} />
                      </button>
                    </div>
                  ) : (
                    submissions.map(s => (
                      <div className="activity-row" key={s.id}>
                        <span className="activity-icon">
                          <Clapperboard size={16} />
                        </span>
                        <div>
                          <b>{s.campaignTitle}</b>
                          <small>
                            {new Date(s.createdAt).toLocaleDateString('en-PH')}
                          </small>
                        </div>
                        <span className={'status ' + s.status}>{s.status}</span>
                      </div>
                    ))
                  )}
                </section>
              </div>
            </>
          )}
        </main>
      )}

      {activeTab === 'How it works' && (
        <main className="how-page">
          <div className="eyebrow dark">
            <Clapperboard size={14} /> SIMPLE BY DESIGN
          </div>
          <h1 className="page-title">
            From scroll to <em>side hustle.</em>
          </h1>
          <p className="how-intro">
            A straightforward way to turn your editing skills into opportunities
            with creators and brands.
          </p>
          <div className="steps-grid">
            <div>
              <span>01</span>
              <Search size={26} />
              <h3>Find a campaign</h3>
              <p>
                Explore briefs from creators and brands. Check the topic,
                platforms, rules, and reward per approved clip.
              </p>
            </div>
            <div>
              <span>02</span>
              <Clapperboard size={26} />
              <h3>Make your cut</h3>
              <p>
                Apply to a campaign, follow its brief, and create original
                short-form edits that add value.
              </p>
            </div>
            <div>
              <span>03</span>
              <Upload size={26} />
              <h3>Submit your clip</h3>
              <p>
                Share your public TikTok, Reel, or Short link so the campaign
                team can review it.
              </p>
            </div>
            <div>
              <span>04</span>
              <Wallet size={26} />
              <h3>Track your rewards</h3>
              <p>
                See review statuses and approved reward amounts in your
                dashboard. Payout arrangements are confirmed with each campaign.
              </p>
            </div>
          </div>
          <div className="notice-panel">
            <ShieldCheck size={22} />
            <div>
              <b>Creator-first, always.</b>
              <p>
                Only use footage you have permission to edit and publish.
                Campaign rules, view requirements, and payout terms should be
                agreed before work begins.
              </p>
            </div>
          </div>
          <button className="primary-btn" onClick={() => go('Discover')}>
            Explore campaigns <ArrowUpRight size={16} />
          </button>
        </main>
      )}

      <footer className="footer">
        <div className="footer-brand">
          <span className="brand-mark">
            <Clapperboard size={17} />
          </span>
          <b>
            clip<span className="brand-accent">bayan</span>
          </b>
        </div>
        <span>Made for Filipino creators. © 2026 ClipBayan.</span>
        <div>
          <button onClick={() => go('How it works')}>How it works</button>
          <button onClick={() => setBrandOpen(true)}>For brands</button>
        </div>
      </footer>

      {selected && (
        <div
          className="modal-backdrop"
          onMouseDown={e => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div className="campaign-modal">
            <button className="modal-close" onClick={() => setSelected(null)}>
              <X size={18} />
            </button>
            <div className="eyebrow dark">
              <BriefcaseBusiness size={14} /> CAMPAIGN BRIEF
            </div>
            <span className="modal-brand">
              {selected.brand} · {selected.category}
            </span>
            <h2>{selected.title}</h2>
            <p>{selected.description}</p>
            <div className="brief-grid">
              <div>
                <small>REWARD PER APPROVED CLIP</small>
                <b>{peso(selected.rate)}</b>
              </div>
              <div>
                <small>CAMPAIGN BUDGET</small>
                <b>{peso(selected.budget)}</b>
              </div>
              <div>
                <small>PLATFORMS</small>
                <b>{selected.platform}</b>
              </div>
              <div>
                <small>CAMPAIGN REACH</small>
                <b>{selected.views} views</b>
              </div>
            </div>
            <div className="brief-note">
              <ShieldCheck size={18} />
              <span>
                Rewards are illustrative campaign terms for this demo listing.
                Confirm final eligibility, view thresholds, deadlines, and
                payment arrangements with the campaign owner before editing.
              </span>
            </div>
            <div className="modal-actions">
              <button
                className="primary-btn"
                disabled={busy}
                onClick={() => apply(selected)}
              >
                {busy ? 'Sending...' : 'Apply to campaign'}{' '}
                <ArrowUpRight size={16} />
              </button>
              <button
                className="outline-btn"
                onClick={() => {
                  setShowSubmit(true);
                  setSelected(selected);
                }}
              >
                Submit a clip
              </button>
            </div>
            {showSubmit && (
              <div className="submit-form">
                <label>Public video link</label>
                <input
                  value={clipLink}
                  onChange={e => setClipLink(e.target.value)}
                  placeholder="https://www.tiktok.com/@you/video/..."
                />
                <button
                  className="primary-btn"
                  disabled={busy}
                  onClick={submitClip}
                >
                  Send for review <Upload size={15} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {brandOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={e => {
            if (e.target === e.currentTarget) setBrandOpen(false);
          }}
        >
          <div className="campaign-modal brand-modal">
            <button className="modal-close" onClick={() => setBrandOpen(false)}>
              <X size={18} />
            </button>
            <div className="eyebrow dark">
              <BriefcaseBusiness size={14} /> FOR BRANDS & CREATORS
            </div>
            <h2>Put your best content in motion.</h2>
            <p>
              Tell us what you're promoting and what kind of clips you need.
              We'll review your campaign request and get back to you.
            </p>
            <div className="form-stack">
              <label>Brand or creator name</label>
              <input
                value={brandName}
                onChange={e => setBrandName(e.target.value)}
                placeholder="Your brand name"
              />
              <label>Contact email</label>
              <input
                type="email"
                value={brandEmail}
                onChange={e => setBrandEmail(e.target.value)}
                placeholder="you@brand.com"
              />
              <label>Campaign brief</label>
              <textarea
                value={brandBrief}
                onChange={e => setBrandBrief(e.target.value)}
                placeholder="What content should clippers turn into short videos? Include platforms, goals, and your budget."
                rows={4}
              />
              <button
                className="primary-btn"
                disabled={busy}
                onClick={sendBrandRequest}
              >
                Send campaign request <ArrowUpRight size={16} />
              </button>
            </div>
            <small className="form-footnote">
              Submitting a request does not publish a campaign or create a
              payment obligation.
            </small>
          </div>
        </div>
      )}
    </div>
  );
}
export default App;
