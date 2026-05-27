import { useState, useEffect } from "react";

const UNIVERSAL_COMMUNITIES = [
  { id: "u_research", name: "Diagnosis & Research", icon: "🧠", desc: "Clinical info, studies, self-assessment" },
  { id: "u_relationships", name: "Relationships", icon: "🔗", desc: "Navigating connections with others" },
  { id: "u_legal", name: "Legal & System", icon: "⚖️", desc: "Courts, probation, institutions" },
  { id: "u_creative", name: "Creative & Art", icon: "🎨", desc: "Expression, writing, music, visual art" },
];

const CLUSTERS = [
  {
    id: "a", label: "Cluster A", subtitle: "Odd & Eccentric", color: "#7c3aed",
    diagnoses: [
      { id: "paranoid", name: "Paranoid PD", icon: "👁️" },
      { id: "schizoid", name: "Schizoid PD", icon: "🌑" },
      { id: "schizotypal", name: "Schizotypal PD", icon: "🔮" },
    ]
  },
  {
    id: "b", label: "Cluster B", subtitle: "Dramatic & Emotional", color: "#ff4500",
    diagnoses: [
      { id: "aspd", name: "Antisocial PD", icon: "◈" },
      { id: "bpd", name: "Borderline PD", icon: "🌊" },
      { id: "histrionic", name: "Histrionic PD", icon: "🎭" },
      { id: "npd", name: "Narcissistic PD", icon: "🪞" },
    ]
  },
  {
    id: "c", label: "Cluster C", subtitle: "Anxious & Fearful", color: "#0ea5e9",
    diagnoses: [
      { id: "avoidant", name: "Avoidant PD", icon: "🚪" },
      { id: "dependent", name: "Dependent PD", icon: "🧩" },
      { id: "ocpd", name: "OC Personality D", icon: "🔒" },
    ]
  }
];

const ALL_COMMUNITIES = [
  ...UNIVERSAL_COMMUNITIES,
  ...CLUSTERS.flatMap(cl =>
    cl.diagnoses.map(d => ({
      id: `${cl.id}_${d.id}`,
      name: `${d.name} — General`,
      icon: d.icon,
      desc: `General discussion for ${d.name}`,
      clusterId: cl.id,
      diagnosisId: d.id,
      diagnosisName: d.name,
    }))
  )
];

const STORAGE_KEY = "pd_underground_v1";

const defaultData = {
  users: [],
  posts: [
    {
      id: "p1", communityId: "u_research", authorName: "ghost_empiricist",
      title: "PCL-R vs DSM-5: why the checklist still matters",
      body: "The DSM-5 criteria for ASPD are honestly too broad — they basically describe anyone who's been incarcerated. The Hare PCL-R is more granular but requires trained administration. Curious how others navigate self-understanding when the clinical tools are gated.",
      timestamp: Date.now() - 86400000 * 3, upvotes: 14, replies: []
    },
    {
      id: "p2", communityId: "u_relationships", authorName: "nullsignal",
      title: "How do you maintain long-term relationships without masking 24/7",
      body: "Not asking for sympathy. Genuinely curious about sustainable strategies. The exhaustion of constant calibration is real and I'm interested in what works practically.",
      timestamp: Date.now() - 86400000, upvotes: 22, replies: []
    },
    {
      id: "p3", communityId: "b_aspd", authorName: "cold_file",
      title: "ASPD and the workplace — functional strategies",
      body: "Curious what's worked for others in terms of navigating professional environments. The performance overhead is real but some structures help more than others.",
      timestamp: Date.now() - 3600000 * 5, upvotes: 8, replies: []
    },
    {
      id: "p4", communityId: "u_creative", authorName: "vector_blank",
      title: "Characters written by people who get it vs. Hollywood versions",
      body: "Amy Dunne, Anton Chigurh, Patrick Bateman — all interesting but all written by neurotypicals projecting. Anyone found fiction where the interiority actually tracks?",
      timestamp: Date.now() - 3600000 * 2, upvotes: 31, replies: []
    },
    {
      id: "p5", communityId: "b_bpd", authorName: "tidal_loop",
      title: "The split isn't dramatic — it's just fast",
      body: "People think BPD splitting looks like a meltdown. Sometimes it's just a quiet update. One moment fine, next moment the whole relationship is recontextualized. Anyone else find the speed of it more disorienting than the intensity?",
      timestamp: Date.now() - 3600000 * 8, upvotes: 19, replies: []
    },
    {
      id: "p6", communityId: "a_schizoid", authorName: "interior_only",
      title: "Schizoid ≠ lonely. Why does everyone assume otherwise.",
      body: "The conflation of solitude-preference with loneliness is exhausting to correct. Rich inner life, low need for external input. Not broken. Curious if others get the same projections.",
      timestamp: Date.now() - 86400000 * 2, upvotes: 27, replies: []
    },
    {
      id: "p7", communityId: "b_npd", authorName: "mirror_logic",
      title: "Covert vs overt — the distinction is undertheorized",
      body: "Most NPD content describes the grandiose/overt presentation. The covert variant is almost entirely absent from serious discussion. Different behavioral profile, same underlying structure. Anyone doing real reading on this?",
      timestamp: Date.now() - 86400000 * 1, upvotes: 16, replies: []
    },
    {
      id: "p8", communityId: "c_avoidant", authorName: "threshold_zero",
      title: "AvPD vs social anxiety — the line matters clinically",
      body: "Social anxiety is about fear of negative evaluation. AvPD is more fundamental — it's about core beliefs of inadequacy. The interventions differ. Curious how others draw this distinction in their own experience.",
      timestamp: Date.now() - 3600000 * 12, upvotes: 11, replies: []
    },
  ]
};

function timeAgo(ts) {
  const diff = Date.now() - ts;
  if (diff < 60000) return "just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}

function genId() { return Math.random().toString(36).slice(2, 10); }

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : defaultData;
  } catch { return defaultData; }
}

function saveData(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
}

export default function App() {
  const [data, setData] = useState(() => loadData());
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  const [showSidebar, setShowSidebar] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  const [view, setView] = useState("home");
  const [activeCommunityId, setActiveCommunityId] = useState(null);
  const [activeClusterId, setActiveClusterId] = useState(null);
  const [activePostId, setActivePostId] = useState(null);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [regForm, setRegForm] = useState({ username: "", password: "", confirm: "" });
  const [newPost, setNewPost] = useState({ title: "", body: "", communityId: "" });
  const [replyText, setReplyText] = useState("");
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState("new");

  const save = (nd) => { setData(nd); saveData(nd); };

  const getCommunity = (id) => ALL_COMMUNITIES.find(c => c.id === id);
  const getClusterForCommunity = (id) => {
    const comm = getCommunity(id);
    if (!comm || !comm.clusterId) return null;
    return CLUSTERS.find(cl => cl.id === comm.clusterId);
  };
  const sortedPosts = (posts) => {
    if (sortBy === "top") return [...posts].sort((a, b) => b.upvotes - a.upvotes);
    return [...posts].sort((a, b) => b.timestamp - a.timestamp);
  };

  const handleRegister = () => {
    setError("");
    if (!regForm.username.trim() || !regForm.password) { setError("All fields required."); return; }
    if (regForm.password !== regForm.confirm) { setError("Passwords don't match."); return; }
    if (data.users.find(u => u.username.toLowerCase() === regForm.username.toLowerCase())) { setError("Username taken."); return; }
    const user = { id: genId(), username: regForm.username.trim(), password: regForm.password, joined: Date.now() };
    save({ ...data, users: [...data.users, user] });
    setCurrentUser(user);
    setRegForm({ username: "", password: "", confirm: "" });
    setView("home");
  };

  const handleLogin = () => {
    setError("");
    const user = data.users.find(u => u.username.toLowerCase() === loginForm.username.toLowerCase() && u.password === loginForm.password);
    if (!user) { setError("Invalid credentials."); return; }
    setCurrentUser(user);
    setLoginForm({ username: "", password: "" });
    setView("home");
  };

  const handleUpvote = (postId) => {
    save({ ...data, posts: data.posts.map(p => p.id === postId ? { ...p, upvotes: p.upvotes + 1 } : p) });
  };

  const handleSubmitPost = () => {
    setError("");
    if (!newPost.title.trim() || !newPost.body.trim() || !newPost.communityId) { setError("All fields required."); return; }
    const post = { id: genId(), communityId: newPost.communityId, authorName: currentUser.username, title: newPost.title.trim(), body: newPost.body.trim(), timestamp: Date.now(), upvotes: 1, replies: [] };
    save({ ...data, posts: [...data.posts, post] });
    setNewPost({ title: "", body: "", communityId: "" });
    setView("home");
  };

  const handleReply = (postId) => {
    if (!replyText.trim()) return;
    const reply = { id: genId(), authorName: currentUser.username, body: replyText.trim(), timestamp: Date.now(), upvotes: 0 };
    save({ ...data, posts: data.posts.map(p => p.id === postId ? { ...p, replies: [...p.replies, reply] } : p) });
    setReplyText("");
  };

  const s = styles;

  const NavBar = () => (
    <div style={s.nav}>
      <div style={s.navInner}>
        <div style={s.logo} onClick={() => { setView("home"); setShowSidebar(false); }}>
          <span style={s.logoIcon}>◈</span>
          <span style={s.logoText}>{isMobile ? "PD Underground" : "Personality Disorder Underground"}</span>
        </div>
        <div style={s.navUser}>
          {isMobile && (
            <button style={{ ...s.btnOutline, padding: "6px 10px" }} onClick={() => setShowSidebar(v => !v)}>
              ☰ Communities
            </button>
          )}
          {currentUser ? (
            <>
              {!isMobile && <span style={s.usernameLabel}>u/{currentUser.username}</span>}
              <button style={s.btnOrange} onClick={() => { setView("newpost"); setError(""); setShowSidebar(false); }}>+ Post</button>
              <button style={s.btnGhost} onClick={() => { setCurrentUser(null); setView("home"); }}>Out</button>
            </>
          ) : (
            <>
              <button style={s.btnOutline} onClick={() => { setView("login"); setError(""); setShowSidebar(false); }}>Log in</button>
              <button style={s.btnOrange} onClick={() => { setView("register"); setError(""); setShowSidebar(false); }}>Sign up</button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  const PostCard = ({ post }) => {
    const comm = getCommunity(post.communityId);
    const cluster = getClusterForCommunity(post.communityId);
    return (
      <div style={s.postCard} onClick={() => { setActivePostId(post.id); setView("post"); }}>
        <div style={s.voteCol}>
          <button style={s.upvoteBtn} onClick={e => { e.stopPropagation(); handleUpvote(post.id); }}>▲</button>
          <span style={s.voteCount}>{post.upvotes}</span>
        </div>
        <div style={s.postContent}>
          <div style={s.postMeta}>
            {cluster && <span style={{ ...s.clusterPill, background: cluster.color + "22", color: cluster.color, border: `1px solid ${cluster.color}44` }}>{cluster.label}</span>}
            <span style={s.catBadge}>{comm?.icon} {comm?.name}</span>
            <span style={s.metaText}>u/{post.authorName} · {timeAgo(post.timestamp)}</span>
          </div>
          <div style={s.postTitle}>{post.title}</div>
          <div style={s.postPreview}>{post.body.slice(0, 120)}{post.body.length > 120 ? "..." : ""}</div>
          <div style={s.postFooter}>
            <span style={s.replyCount}>💬 {post.replies.length} {post.replies.length === 1 ? "comment" : "comments"}</span>
          </div>
        </div>
      </div>
    );
  };

  if (view === "login") return (
    <div style={s.page}><NavBar />
      <div style={s.formWrap}><div style={s.formBox}>
        <h2 style={s.formTitle}>Log in</h2>
        {error && <div style={s.error}>{error}</div>}
        <input style={s.input} placeholder="Username" value={loginForm.username} onChange={e => setLoginForm({ ...loginForm, username: e.target.value })} />
        <input style={s.input} type="password" placeholder="Password" value={loginForm.password} onChange={e => setLoginForm({ ...loginForm, password: e.target.value })} onKeyDown={e => e.key === "Enter" && handleLogin()} />
        <button style={s.btnPrimary} onClick={handleLogin}>Log in</button>
        <div style={s.formSwitch}>New here? <span style={s.link} onClick={() => { setView("register"); setError(""); }}>Sign up</span></div>
      </div></div>
    </div>
  );

  if (view === "register") return (
    <div style={s.page}><NavBar />
      <div style={s.formWrap}><div style={s.formBox}>
        <h2 style={s.formTitle}>Create account</h2>
        {error && <div style={s.error}>{error}</div>}
        <input style={s.input} placeholder="Username" value={regForm.username} onChange={e => setRegForm({ ...regForm, username: e.target.value })} />
        <input style={s.input} type="password" placeholder="Password" value={regForm.password} onChange={e => setRegForm({ ...regForm, password: e.target.value })} />
        <input style={s.input} type="password" placeholder="Confirm password" value={regForm.confirm} onChange={e => setRegForm({ ...regForm, confirm: e.target.value })} onKeyDown={e => e.key === "Enter" && handleRegister()} />
        <button style={s.btnPrimary} onClick={handleRegister}>Sign up</button>
        <div style={s.formSwitch}>Already registered? <span style={s.link} onClick={() => { setView("login"); setError(""); }}>Log in</span></div>
      </div></div>
    </div>
  );

  if (view === "newpost") return (
    <div style={s.page}><NavBar />
      <div style={s.formWrap}><div style={{ ...s.formBox, maxWidth: 640 }}>
        <h2 style={s.formTitle}>New Post</h2>
        {error && <div style={s.error}>{error}</div>}
        <select style={s.input} value={newPost.communityId} onChange={e => setNewPost({ ...newPost, communityId: e.target.value })}>
          <option value="">Select a community</option>
          <optgroup label="— Universal">
            {UNIVERSAL_COMMUNITIES.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
          </optgroup>
          {CLUSTERS.map(cl => (
            <optgroup key={cl.id} label={`— ${cl.label}: ${cl.subtitle}`}>
              {cl.diagnoses.map(d => (
                <option key={`${cl.id}_${d.id}`} value={`${cl.id}_${d.id}`}>{d.icon} {d.name} — General</option>
              ))}
            </optgroup>
          ))}
        </select>
        <input style={s.input} placeholder="Title" value={newPost.title} onChange={e => setNewPost({ ...newPost, title: e.target.value })} />
        <textarea style={{ ...s.input, height: 140, resize: "vertical" }} placeholder="Body text" value={newPost.body} onChange={e => setNewPost({ ...newPost, body: e.target.value })} />
        <div style={{ display: "flex", gap: 10 }}>
          <button style={s.btnPrimary} onClick={handleSubmitPost}>Post</button>
          <button style={{ ...s.btnGhost, border: "1px solid #343536" }} onClick={() => setView("home")}>Cancel</button>
        </div>
      </div></div>
    </div>
  );

  if (view === "post") {
    const activePost = data.posts.find(p => p.id === activePostId);
    if (!activePost) { setView("home"); return null; }
    const comm = getCommunity(activePost.communityId);
    const cluster = getClusterForCommunity(activePost.communityId);
    return (
      <div style={s.page}><NavBar />
        <div style={s.main}>
          <div style={s.breadcrumb}>
            <span style={s.link} onClick={() => setView("home")}>Home</span>
            {cluster && <><span style={s.sep}> › </span><span style={s.link} onClick={() => { setActiveClusterId(cluster.id); setView("cluster"); }}>{cluster.label}</span></>}
            <span style={s.sep}> › </span>
            <span style={s.link} onClick={() => { setActiveCommunityId(activePost.communityId); setView("community"); }}>{comm?.name}</span>
          </div>
          <div style={{ ...s.postCard, cursor: "default", marginBottom: 0 }}>
            <div style={s.voteCol}>
              <button style={s.upvoteBtn} onClick={() => handleUpvote(activePost.id)}>▲</button>
              <span style={s.voteCount}>{activePost.upvotes}</span>
            </div>
            <div style={s.postContent}>
              <div style={s.postMeta}>
                {cluster && <span style={{ ...s.clusterPill, background: cluster.color + "22", color: cluster.color, border: `1px solid ${cluster.color}44` }}>{cluster.label}</span>}
                <span style={s.catBadge}>{comm?.icon} {comm?.name}</span>
                <span style={s.metaText}>u/{activePost.authorName} · {timeAgo(activePost.timestamp)}</span>
              </div>
              <div style={{ ...s.postTitle, fontSize: 20, marginBottom: 12 }}>{activePost.title}</div>
              <div style={{ color: "#d7dadc", fontSize: 15, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{activePost.body}</div>
            </div>
          </div>
          <div style={s.commentSection}>
            <div style={s.commentHeader}>{activePost.replies.length} Comments</div>
            {currentUser ? (
              <div style={s.replyBox}>
                <textarea style={{ ...s.input, height: 90, resize: "vertical" }} placeholder="What are your thoughts?" value={replyText} onChange={e => setReplyText(e.target.value)} />
                <button style={{ ...s.btnPrimary, marginTop: 8, alignSelf: "flex-end" }} onClick={() => handleReply(activePost.id)}>Comment</button>
              </div>
            ) : (
              <div style={s.loginPrompt}><span style={s.link} onClick={() => { setView("login"); setError(""); }}>Log in</span> or <span style={s.link} onClick={() => { setView("register"); setError(""); }}>sign up</span> to comment.</div>
            )}
            {activePost.replies.map(r => (
              <div key={r.id} style={s.comment}>
                <div style={s.commentMeta}>u/{r.authorName} · {timeAgo(r.timestamp)}</div>
                <div style={s.commentBody}>{r.body}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (view === "community" && activeCommunityId) {
    const comm = getCommunity(activeCommunityId);
    const cluster = getClusterForCommunity(activeCommunityId);
    const posts = sortedPosts(data.posts.filter(p => p.communityId === activeCommunityId));
    return (
      <div style={s.page}><NavBar />
        <div style={s.main}>
          <div style={{ ...s.catHeader, borderLeft: `4px solid ${cluster?.color || "#ff4500"}` }}>
            <div style={s.catHeaderIcon}>{comm?.icon}</div>
            <div>
              <div style={s.catHeaderName}>{comm?.name}</div>
              <div style={s.catHeaderDesc}>{comm?.desc}</div>
              {cluster && <div style={{ color: cluster.color, fontSize: 12, marginTop: 4, fontWeight: 600 }}>{cluster.label} · {cluster.subtitle}</div>}
            </div>
          </div>
          <div style={s.sortBar}>
            <span style={s.link} onClick={() => cluster ? (() => { setActiveClusterId(cluster.id); setView("cluster"); })() : setView("home")}>← Back</span>
            <div style={s.sortBtns}>
              <button style={sortBy === "new" ? s.sortActive : s.sortBtn} onClick={() => setSortBy("new")}>New</button>
              <button style={sortBy === "top" ? s.sortActive : s.sortBtn} onClick={() => setSortBy("top")}>Top</button>
            </div>
          </div>
          {posts.length === 0 ? <div style={s.empty}>No posts yet. Be the first.</div> : posts.map(p => <PostCard key={p.id} post={p} />)}
        </div>
      </div>
    );
  }

  if (view === "cluster" && activeClusterId) {
    const cluster = CLUSTERS.find(cl => cl.id === activeClusterId);
    const clusterPostIds = cluster.diagnoses.map(d => `${cluster.id}_${d.id}`);
    const posts = sortedPosts(data.posts.filter(p => clusterPostIds.includes(p.communityId)));
    return (
      <div style={s.page}><NavBar />
        <div style={s.main}>
          <div style={{ ...s.clusterBanner, borderLeft: `4px solid ${cluster.color}` }}>
            <div style={{ ...s.clusterBannerLabel, color: cluster.color }}>{cluster.label}</div>
            <div style={s.clusterBannerSub}>{cluster.subtitle}</div>
          </div>
          <div style={s.homeLayout}>
            <div style={s.feedCol}>
              <div style={s.sortBar}>
                <span style={s.link} onClick={() => setView("home")}>← All clusters</span>
                <div style={s.sortBtns}>
                  <button style={sortBy === "new" ? s.sortActive : s.sortBtn} onClick={() => setSortBy("new")}>New</button>
                  <button style={sortBy === "top" ? s.sortActive : s.sortBtn} onClick={() => setSortBy("top")}>Top</button>
                </div>
              </div>
              {posts.length === 0 ? <div style={s.empty}>No posts yet in this cluster.</div> : posts.map(p => <PostCard key={p.id} post={p} />)}
            </div>
            <div style={s.sideCol}>
              <div style={s.sideBox}>
                <div style={s.sideTitle}>Communities in {cluster.label}</div>
                {cluster.diagnoses.map(d => {
                  const commId = `${cluster.id}_${d.id}`;
                  const count = data.posts.filter(p => p.communityId === commId).length;
                  return (
                    <div key={commId} style={s.catItem} onClick={() => { setActiveCommunityId(commId); setView("community"); }}>
                      <span style={s.catItemIcon}>{d.icon}</span>
                      <div>
                        <div style={s.catItemName}>{d.name}</div>
                        <div style={s.catItemDesc}>{count} post{count !== 1 ? "s" : ""}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // HOME
  const allSortedPosts = sortedPosts(data.posts);
  return (
    <div style={s.page}><NavBar />
      <div style={s.main}>
        <div style={{ ...s.homeLayout, flexDirection: isMobile ? "column" : "row" }}>
          {isMobile && showSidebar && (
            <div style={s.sideCol}>
              <div style={s.sideBox}>
                <div style={s.sideTitle}>Universal Communities</div>
                {UNIVERSAL_COMMUNITIES.map(c => (
                  <div key={c.id} style={s.catItem} onClick={() => { setActiveCommunityId(c.id); setView("community"); setShowSidebar(false); }}>
                    <span style={s.catItemIcon}>{c.icon}</span>
                    <div><div style={s.catItemName}>{c.name}</div><div style={s.catItemDesc}>{c.desc}</div></div>
                  </div>
                ))}
              </div>
              {CLUSTERS.map(cl => (
                <div key={cl.id} style={{ ...s.sideBox, borderLeft: `3px solid ${cl.color}` }}>
                  <div style={s.sideTitle}>
                    <span style={{ color: cl.color }}>{cl.label}</span>
                    <span style={{ color: "#818384", fontWeight: 400, fontSize: 12, marginLeft: 6 }}>{cl.subtitle}</span>
                    <span style={{ ...s.link, float: "right", fontSize: 12 }} onClick={() => { setActiveClusterId(cl.id); setView("cluster"); setShowSidebar(false); }}>View all →</span>
                  </div>
                  {cl.diagnoses.map(d => {
                    const commId = `${cl.id}_${d.id}`;
                    return (
                      <div key={commId} style={s.catItem} onClick={() => { setActiveCommunityId(commId); setView("community"); setShowSidebar(false); }}>
                        <span style={s.catItemIcon}>{d.icon}</span>
                        <div><div style={s.catItemName}>{d.name}</div><div style={s.catItemDesc}>General discussion</div></div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
          <div style={s.feedCol}>
            <div style={s.sortBar}>
              <span style={s.feedLabel}>All Posts</span>
              <div style={s.sortBtns}>
                <button style={sortBy === "new" ? s.sortActive : s.sortBtn} onClick={() => setSortBy("new")}>New</button>
                <button style={sortBy === "top" ? s.sortActive : s.sortBtn} onClick={() => setSortBy("top")}>Top</button>
              </div>
            </div>
            {allSortedPosts.map(p => <PostCard key={p.id} post={p} />)}
          </div>
          {!isMobile && (
          <div style={s.sideCol}>
            <div style={s.sideBox}>
              <div style={s.sideTitle}>Universal Communities</div>
              {UNIVERSAL_COMMUNITIES.map(c => (
                <div key={c.id} style={s.catItem} onClick={() => { setActiveCommunityId(c.id); setView("community"); }}>
                  <span style={s.catItemIcon}>{c.icon}</span>
                  <div>
                    <div style={s.catItemName}>{c.name}</div>
                    <div style={s.catItemDesc}>{c.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            {CLUSTERS.map(cl => (
              <div key={cl.id} style={{ ...s.sideBox, borderLeft: `3px solid ${cl.color}` }}>
                <div style={s.sideTitle}>
                  <span style={{ color: cl.color }}>{cl.label}</span>
                  <span style={{ color: "#818384", fontWeight: 400, fontSize: 12, marginLeft: 6 }}>{cl.subtitle}</span>
                  <span style={{ ...s.link, float: "right", fontSize: 12 }} onClick={() => { setActiveClusterId(cl.id); setView("cluster"); }}>View all →</span>
                </div>
                {cl.diagnoses.map(d => {
                  const commId = `${cl.id}_${d.id}`;
                  return (
                    <div key={commId} style={s.catItem} onClick={() => { setActiveCommunityId(commId); setView("community"); }}>
                      <span style={s.catItemIcon}>{d.icon}</span>
                      <div>
                        <div style={s.catItemName}>{d.name}</div>
                        <div style={s.catItemDesc}>General discussion</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
            <div style={s.sideBox}>
              <div style={{ color: "#9a9b9c", fontSize: 13, lineHeight: 1.6 }}>
                A space for people with personality disorders or those researching them. No performative empathy required.
              </div>
              {!currentUser && <button style={{ ...s.btnPrimary, marginTop: 12, width: "100%" }} onClick={() => { setView("register"); setError(""); }}>Join the community</button>}
            </div>
          </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { background: "#1a1a1b", minHeight: "100vh", fontFamily: "'IBM Plex Sans', 'Segoe UI', sans-serif", color: "#d7dadc" },
  nav: { background: "#1a1a1b", borderBottom: "1px solid #343536", position: "sticky", top: 0, zIndex: 100 },
  navInner: { maxWidth: 1200, margin: "0 auto", padding: "0 16px", height: 48, display: "flex", alignItems: "center", justifyContent: "space-between" },
  logo: { display: "flex", alignItems: "center", gap: 8, cursor: "pointer" },
  logoIcon: { fontSize: 20, color: "#ff4500" },
  logoText: { fontWeight: 700, fontSize: 16, letterSpacing: "-0.3px", color: "#d7dadc" },
  navUser: { display: "flex", alignItems: "center", gap: 10 },
  usernameLabel: { color: "#d7dadc", fontSize: 13 },
  btnOrange: { background: "#ff4500", color: "#fff", border: "none", borderRadius: 20, padding: "6px 14px", fontSize: 13, fontWeight: 600, cursor: "pointer" },
  btnGhost: { background: "transparent", color: "#818384", border: "none", borderRadius: 20, padding: "6px 14px", fontSize: 13, cursor: "pointer" },
  btnOutline: { background: "transparent", color: "#d7dadc", border: "1px solid #818384", borderRadius: 20, padding: "6px 14px", fontSize: 13, cursor: "pointer" },
  btnPrimary: { background: "#ff4500", color: "#fff", border: "none", borderRadius: 20, padding: "8px 20px", fontSize: 14, fontWeight: 600, cursor: "pointer" },
  main: { maxWidth: 1200, margin: "0 auto", padding: "20px 16px" },
  homeLayout: { display: "flex", gap: 24 },
  feedCol: { flex: 1, minWidth: 0 },
  sideCol: { width: 310, flexShrink: 0 },
  sortBar: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  feedLabel: { color: "#d7dadc", fontWeight: 600, fontSize: 15 },
  sortBtns: { display: "flex", gap: 6 },
  sortBtn: { background: "transparent", border: "1px solid #343536", color: "#818384", borderRadius: 20, padding: "4px 12px", fontSize: 12, cursor: "pointer" },
  sortActive: { background: "#343536", border: "1px solid #343536", color: "#d7dadc", borderRadius: 20, padding: "4px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600 },
  postCard: { background: "#272729", border: "1px solid #343536", borderRadius: 4, marginBottom: 10, display: "flex", cursor: "pointer" },
  voteCol: { width: 40, background: "#1a1a1b", borderRadius: "4px 0 0 4px", display: "flex", flexDirection: "column", alignItems: "center", padding: "8px 4px", gap: 4 },
  upvoteBtn: { background: "none", border: "none", color: "#818384", fontSize: 14, cursor: "pointer", padding: 2, lineHeight: 1 },
  voteCount: { color: "#d7dadc", fontSize: 12, fontWeight: 700 },
  postContent: { flex: 1, padding: "10px 14px" },
  postMeta: { display: "flex", alignItems: "center", gap: 6, marginBottom: 6, flexWrap: "wrap" },
  clusterPill: { borderRadius: 12, padding: "2px 7px", fontSize: 10, fontWeight: 700, letterSpacing: "0.3px" },
  catBadge: { background: "#343536", color: "#d7dadc", borderRadius: 12, padding: "2px 8px", fontSize: 11, fontWeight: 600 },
  metaText: { color: "#818384", fontSize: 11 },
  postTitle: { color: "#d7dadc", fontWeight: 600, fontSize: 16, lineHeight: 1.4, marginBottom: 6 },
  postPreview: { color: "#9a9b9c", fontSize: 13, lineHeight: 1.5 },
  postFooter: { marginTop: 8 },
  replyCount: { color: "#818384", fontSize: 12 },
  sideBox: { background: "#272729", border: "1px solid #343536", borderRadius: 4, padding: 14, marginBottom: 14 },
  sideTitle: { color: "#d7dadc", fontWeight: 700, fontSize: 13, marginBottom: 10, borderBottom: "1px solid #343536", paddingBottom: 8 },
  catItem: { display: "flex", alignItems: "flex-start", gap: 10, padding: "7px 0", borderBottom: "1px solid #2d2d2e", cursor: "pointer" },
  catItemIcon: { fontSize: 16, marginTop: 1 },
  catItemName: { color: "#d7dadc", fontSize: 13, fontWeight: 600 },
  catItemDesc: { color: "#818384", fontSize: 11, marginTop: 1 },
  clusterBanner: { background: "#272729", border: "1px solid #343536", borderRadius: 4, padding: "14px 18px", marginBottom: 16 },
  clusterBannerLabel: { fontWeight: 800, fontSize: 22, letterSpacing: "-0.5px" },
  clusterBannerSub: { color: "#9a9b9c", fontSize: 14, marginTop: 2 },
  formWrap: { display: "flex", justifyContent: "center", padding: "40px 16px" },
  formBox: { background: "#272729", border: "1px solid #343536", borderRadius: 4, padding: 28, width: "100%", maxWidth: 400, display: "flex", flexDirection: "column", gap: 12 },
  formTitle: { color: "#d7dadc", fontWeight: 700, fontSize: 18, margin: 0 },
  input: { background: "#1a1a1b", border: "1px solid #343536", borderRadius: 4, padding: "10px 12px", color: "#d7dadc", fontSize: 14, outline: "none", width: "100%", boxSizing: "border-box", fontFamily: "inherit" },
  error: { background: "#3d1a1a", border: "1px solid #7a2020", color: "#ff6b6b", borderRadius: 4, padding: "8px 12px", fontSize: 13 },
  formSwitch: { color: "#818384", fontSize: 13, textAlign: "center" },
  link: { color: "#ff4500", cursor: "pointer" },
  sep: { color: "#818384" },
  breadcrumb: { color: "#818384", fontSize: 13, marginBottom: 16, display: "block" },
  catHeader: { display: "flex", alignItems: "center", gap: 16, background: "#272729", border: "1px solid #343536", borderRadius: 4, padding: "16px 20px", marginBottom: 16 },
  catHeaderIcon: { fontSize: 32 },
  catHeaderName: { color: "#d7dadc", fontWeight: 700, fontSize: 20 },
  catHeaderDesc: { color: "#818384", fontSize: 13, marginTop: 4 },
  commentSection: { marginTop: 20 },
  commentHeader: { color: "#d7dadc", fontWeight: 600, fontSize: 14, marginBottom: 16 },
  replyBox: { background: "#272729", border: "1px solid #343536", borderRadius: 4, padding: 12, marginBottom: 20, display: "flex", flexDirection: "column" },
  loginPrompt: { color: "#818384", fontSize: 13, marginBottom: 20, background: "#272729", border: "1px solid #343536", borderRadius: 4, padding: 12 },
  comment: { background: "#272729", border: "1px solid #343536", borderRadius: 4, padding: 12, marginBottom: 8 },
  commentMeta: { color: "#818384", fontSize: 11, marginBottom: 6 },
  commentBody: { color: "#d7dadc", fontSize: 14, lineHeight: 1.6 },
  empty: { color: "#818384", textAlign: "center", padding: 40, fontSize: 14 },
};
