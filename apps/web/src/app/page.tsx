const highlights = [
  { label: "Create", title: "Turn imagination into visuals.", copy: "Bring an idea to life with AI-powered image and video creation." },
  { label: "Remix", title: "Make something unmistakably yours.", copy: "Build on creative work with clear permissions and creator attribution." },
  { label: "Discover", title: "Find your next spark.", copy: "Explore fresh ideas and the people shaping visual culture." },
];

export default function HomePage() {
  return (
    <main className="shell">
      <nav className="nav">
        <a className="wordmark" href="/">VYRO<span>.</span></a>
        <div className="navLinks"><a href="#about">About</a><a href="#principles">Our vision</a></div>
        <a className="navAction" href="mailto:hello@vyro.invoit.top">Get in touch</a>
      </nav>

      <section className="hero">
        <div className="eyebrow"><span className="pulse" /> THE CREATIVE WORLD, REIMAGINED</div>
        <h1>Your imagination.<br /><span>Without limits.</span></h1>
        <p className="intro">Create, remix and discover extraordinary AI-powered images and videos. A new creative world is taking shape.</p>
        <div className="heroActions"><a className="primary" href="#about">Explore VYRO <span>↗</span></a><a className="secondary" href="#principles">Discover the vision</a></div>
        <div className="heroFoot"><span>CREATE WHAT YOU CAN IMAGINE</span><span>01 / 03</span></div>
      </section>

      <section className="features" id="about">
        {highlights.map((item, index) => <article className="feature" key={item.label}>
          <div className="featureTop"><span>0{index + 1}</span><span>{item.label}</span></div>
          <h2>{item.title}</h2><p>{item.copy}</p>
        </article>)}
      </section>

      <section className="manifesto" id="principles">
        <p className="eyebrow">A MORE CREATIVE INTERNET</p>
        <h2>Ideas are better<br />when they <em>travel.</em></h2>
        <p>VYRO is being built around creative freedom, responsible AI, transparent attribution and opportunities for creators everywhere.</p>
      </section>

      <footer><a className="wordmark" href="/">VYRO<span>.</span></a><span>© {new Date().getFullYear()} VYRO. Create. Remix. Discover.</span><span>Built for creators, everywhere.</span></footer>
    </main>
  );
}
