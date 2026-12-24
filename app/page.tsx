"use client";

import { useEffect, useRef, useState } from "react";
import {
  CalendarDays, ChartNoAxesCombined, Check, Database, Layers, Mail, Globe,
  Menu, MonitorCog, Network, Plus, Presentation, Table2, X,
} from "lucide-react";
import Brand from "./brand";
import Contact, { type Mode } from "./contact";
import { serviceNames, serviceLabels, type Service } from "./services";

const nav = [
  { id: "home", label: "Home" },
  { id: "services", label: "Services" },
  { id: "approach", label: "Our Approach" },
  { id: "about", label: "About Us" },
  { id: "faq", label: "FAQs" },
];

const services = [
  {
    name: serviceNames[4], heading: serviceLabels[serviceNames[4]], Icon: Layers,
    summary: "Migrate legacy reports and data to Power BI, Tableau, Qlik, Microsoft Fabric or your preferred platform.",
    description: "We review your existing reports and data, define the migration scope and create a phased plan. We validate a pilot with your team before migrating the remaining reports.",
    scope: ["Report inventory, source mapping and migration planning", "Rebuilding reports, dashboards, data models and pipelines", "Microsoft Fabric lakehouse or warehouse and semantic models where needed", "Validation of totals, filters, access and refresh times, followed by handover"],
    example: "Migrate a month-end report from SAP BusinessObjects or SSRS to a modern BI platform, or move the underlying data to Microsoft Fabric. Validate the results with the finance team before switching.",
  },
  {
    name: serviceNames[1], heading: serviceLabels[serviceNames[1]], Icon: Presentation,
    summary: "Make informed technology decisions and identify practical, cost-effective improvements.",
    description: "Before a licence renewal or technology investment, we review your current systems, business needs and opportunities for improvement.",
    scope: ["Review of your current systems and costs", "Evaluation of options, including existing tools", "A prioritised improvement plan"],
    example: "Before renewing a reporting licence, compare the costs and benefits of keeping the platform with the time and training required to switch.",
  },
  {
    name: serviceNames[2], heading: serviceLabels[serviceNames[2]], Icon: ChartNoAxesCombined,
    summary: "Give finance, sales and operations a consistent view of their business performance.",
    description: "We work with your business teams to identify key metrics, agree on calculation rules and develop clear, useful dashboards.",
    scope: ["Metric definitions agreed with business owners", "Dashboard design in Power BI, Tableau or Qlik", "Performance review and guidance for report users"],
    example: "If sales and finance report different monthly revenue figures, review the treatment of returns, dates and tax before rebuilding the dashboard.",
  },
  {
    name: serviceNames[3], heading: serviceLabels[serviceNames[3]], Icon: Database,
    summary: "Connect your data sources, improve data quality and build reliable reporting pipelines.",
    description: "We review how data flows from source systems to reports and identify opportunities to improve reliability.",
    scope: ["Source mapping and integration design", "SQL and data pipeline improvements", "Data checks and documentation"],
    example: "For a manual weekly report, combine files from several teams and check for duplicate or missing records before publishing the results.",
  },
  {
    name: serviceNames[5], heading: serviceLabels[serviceNames[5]], Icon: Network,
    summary: "Plan and configure networks, shared storage and devices to support your business.",
    description: "We assess your team's access requirements, working environment and devices, then plan and document the infrastructure setup.",
    scope: ["Network and device planning", "Account and computer configuration", "Shared storage and permissions"],
    example: "For a new office, configure devices, set up role-based access and document a standard onboarding process.",
  },
  {
    name: serviceNames[6], heading: serviceLabels[serviceNames[6]], Icon: MonitorCog,
    summary: "Maintain reliable IT operations through routine updates, troubleshooting and ongoing support.",
    description: "We agree on the systems covered, how to report issues and how support requests will be managed. The scope is clear from the start.",
    scope: ["Maintenance and software updates", "Troubleshooting recurring problems", "Backup checks and support documentation"],
    example: "For a recurring service issue, investigate the root cause and establish a suitable maintenance process.",
  },
];

const questions = [
  ["Can we start with a small project?", "Yes. We can define a focused project around a single report, a slow data refresh or a recurring IT issue."],
  ["How do you price a project?", "Pricing depends on the project scope, existing systems and required deliverables. We explain the fees and software costs before work begins and discuss any changes with you in advance."],
  ["Do we have to replace our current software?", "No. We first assess your existing tools. A configuration change or data source improvement may be all that is needed."],
  ["Can you move our legacy reporting to Microsoft Fabric?", "Yes. We assess your reports and underlying data, plan the required Fabric migration and validate the rebuilt Power BI reports before retiring existing systems."],
  ["Which reporting tools can you work with?", "We assess legacy reports in SAP BusinessObjects, SSRS, IBM Cognos and Crystal Reports, and plan migrations to Power BI, Tableau, Qlik or Microsoft Fabric. We validate the new reports against the originals before switching."],
  ["What happens after I request a meeting?", "Submit a request at any time and choose a preferred weekday and time in India Standard Time. We will review your request and confirm the meeting or suggest an alternative by email. A request does not reserve a time slot."],
];

export default function Home() {
  const [active, setActive] = useState("home");
  const [menu, setMenu] = useState(false);
  const [chosen, setChosen] = useState(0);
  const [topic, setTopic] = useState<Service>("General enquiry");
  const [mode, setMode] = useState<Mode>("meeting");
  const [sent, setSent] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const sample = useRef<HTMLDialogElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const current = services[chosen];

  useEffect(() => {
    const targets = [...nav.map(item => item.id), "contact"].map(id => document.getElementById(id)!);
    const update = () => {
      let match = "home";
      for (const target of targets) if (target.getBoundingClientRect().top <= 130) match = target.id;
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3) match = "contact";
      setActive(match);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);

  useEffect(() => {
    if (!menu) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setMenu(false); toggle.current?.focus(); }
    };
    const outside = (e: Event) => {
      if (!(e.target as Element).closest(".site-header")) setMenu(false);
    };
    document.addEventListener("keydown", key);
    document.addEventListener("click", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("click", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [menu]);

  function showService(index: number) {
    setChosen(index);
    dialog.current?.showModal();
    if (dialog.current) dialog.current.scrollTop = 0;
  }

  function contact(service?: Service) {
    if (service) setTopic(service);
    setMode("meeting"); setSent(false); setMenu(false);
    dialog.current?.close();
    sample.current?.close();
  }

  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className="site-header" onClick={e => { if ((e.target as Element).closest("a")) setMenu(false); }}>
      <div className="wrap header-inner">
        <Brand home />
        <button aria-label={menu ? "Close menu" : "Open menu"} aria-controls="navigation" aria-expanded={menu}
          className="menu-toggle" ref={toggle} onClick={() => setMenu(!menu)}>{menu ? <X/> : <Menu/>}</button>
        <nav className={menu ? "open" : ""} id="navigation" aria-label="Main navigation">
          {nav.map(link => <a key={link.id} aria-current={active === link.id ? "location" : undefined} href={"#" + link.id}>{link.label}</a>)}
          <a href="/careers">Careers</a>
        </nav>
        <a className="btn dark header-contact" href="#contact" onClick={() => contact()}><Mail size={18} strokeWidth={1.85}/>Get in Touch</a>
      </div>
    </header>
    <main id="main">
      <section id="home" className="hero">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <p className="overline">Remote-First IT Consulting &amp; Managed Services</p>
            <h1>Move Beyond<br/>Legacy Reporting.</h1>
            <p className="description">We help businesses modernise reporting, integrate data and maintain reliable IT systems.</p>
            <div className="row hero-actions">
              <a href="#contact" className="btn primary" onClick={() => contact()}><CalendarDays size={19} strokeWidth={1.8}/>Request a Meeting</a>
              <a href="#services" className="btn outline">Explore Services</a>
            </div>
          </div>
          <div className="hero-art" role="img" aria-label="Illustrative reporting dashboard showing a trend chart, comparison bars and report categories">
            <div className="dashboard">
              <div className="dash-top"><span className="dash-mark"><Layers size={19}/> Reporting Overview</span><span className="dash-tag">Illustrative Dashboard</span></div>
              <div className="dash-title">Business Performance</div>
              <div className="dash-sub">From fragmented reports to a unified view</div>
              <div className="dash-kpis"><div><small>Performance</small><b>Overview</b></div><div><small>Reporting</small><b>Trends</b></div><div><small>Data Quality</small><b>Validation</b></div></div>
              <div className="dash-panel"><div className="dash-panel-title">Performance Over Time <span>Sample Data</span></div>
                <div className="trend-chart"><div className="chart-grid"/><svg viewBox="0 0 400 132" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#a0b5cd" stopOpacity=".55"/><stop offset="1" stopColor="#a0b5cd" stopOpacity="0"/></linearGradient></defs><path d="M0 115 L44 99 L88 108 L132 78 L176 88 L220 58 L264 73 L308 35 L352 49 L400 12 V132 H0Z" fill="url(#shade)"/><path d="M0 115 L44 99 L88 108 L132 78 L176 88 L220 58 L264 73 L308 35 L352 49 L400 12" fill="none" stroke="#305a85" strokeWidth="3" vectorEffect="non-scaling-stroke"/></svg></div>
                <div className="chart-labels"><span>Jan</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span><span>Nov</span></div>
              </div>
              <div className="dash-bottom"><div className="dash-panel bars"><div className="dash-panel-title">Report Categories</div>{[72,48,86,61].map((width,i)=><div className="mini-bar" key={i}><span>{["Sales","Finance","Operations","Service"][i]}</span><i style={{width:width+"%"}}/></div>)}</div><div className="dash-panel data-list"><div className="dash-panel-title">Migration Focus</div>{["Inventory","Rebuild","Verify"].map(t=><p key={t}><Check size={14}/>{t}</p>)}</div></div>
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="services section">
        <div className="wrap">
          <div className="service-intro"><h2>Reporting, Data<br/>and IT Services.</h2><p>From report migration to ongoing IT support, our services focus on practical solutions for your business needs.</p></div>
          <div className="service-grid">
            {services.map(({ name, heading, summary, Icon }, index) => <button className="service" key={name} onClick={() => showService(index)} aria-haspopup="dialog" aria-label={"Learn about " + heading}>
              <span className="service-head"><Icon className="service-icon" size={40} strokeWidth={1.65}/><span className="plus"><Plus size={20} strokeWidth={1.8}/></span></span>
              <span className="service-name">{heading}</span>
              <span className="service-copy">{summary}</span>
            </button>)}
          </div>
        </div>
      </section>

      <section className="platforms">
        <div className="wrap platform-row">
          <div><strong>Reporting &amp; Data Platforms</strong><p>Choose your preferred platform, or work with us to identify a suitable solution.</p></div>
          <div className="platform-names"><span>Power BI</span><span>Tableau</span><span>Qlik</span><span>Microsoft Fabric</span></div>
        </div>
      </section>
      <section id="approach" className="process section">
        <div className="wrap">
          <div className="process-heading">
            <h2>Practical Solutions,<br/>Clear Priorities.</h2>
            <p>We focus on the right solution for your business. Before recommending a new platform, we assess whether your existing tools can meet your needs.</p>
          </div>
          <div className="process-grid">
            <div className="process-step"><h3>Understand Your Needs</h3><p>Review your existing reports, users and key business challenges.</p></div>
            <div className="process-step"><h3>Define the Scope</h3><p>Agree on priorities, deliverables and costs before work begins.</p></div>
            <div className="process-step"><h3>Validate a Pilot</h3><p>Rebuild a pilot report and validate figures, filters and access with your team.</p></div>
            <div className="process-step"><h3>Delivery and Handover</h3><p>Migrate the remaining reports in phases and provide documentation for ongoing maintenance.</p></div>
          </div>
          <button className="sample-link" type="button" onClick={() => sample.current?.showModal()} aria-haspopup="dialog"><Table2 size={19}/>View a Sample Migration Check</button>
        </div>
      </section>
      <section id="about" className="about section">
        <div className="wrap split">
          <img alt="Orange network cables connected to a switch" className="network" src="/network.webp" loading="lazy" width="1536" height="1024" />
          <div className="about-copy">
            <p className="overline">About Us</p>
            <h2>Legate Advisory<span>.</span></h2>
            <p>Legate Advisory is a remote-first IT consulting and services company focused on modern reporting, data engineering and reliable IT operations.</p>
            <p>We collaborate with your team remotely, from the initial consultation to validation and documented handover.</p>
            <a className="btn outline" href="#contact" onClick={() => contact()}>Get in Touch</a>
          </div>
        </div>
      </section>

      <section className="faq section" id="faq">
        <div className="wrap split">
          <div><p className="overline">FAQs</p><h2>Common Questions<span>.</span></h2></div>
          <div className="question-list">
            {questions.map(([question, answer]) => <details key={question}>
              <summary>{question}<Plus aria-hidden="true" size={22} strokeWidth={1.75}/></summary>
              <p>{answer}</p>
            </details>)}
          </div>
        </div>
      </section>

      <section id="contact" className="contact section">
        <div className="wrap split">
          <div className="contact-text">
            <p className="overline">Get in Touch</p>
            <h2>Discuss Your Project.</h2>
            <p>Share your business requirements or describe the challenge you would like to address. Request a meeting or send an enquiry, and we will follow up by email.</p>
            <div className="location"><Globe size={21}/>Remote-First · Online Consultations</div>
          </div>
          <Contact service={topic} onChange={setTopic} mode={mode} onMode={setMode} sent={sent} onSent={setSent}/>
        </div>
      </section>
    </main>

    <footer><div className="wrap footer-inner">
      <Brand home/>
      <div className="footer-links">{nav.map(link => <a key={link.id} href={"#" + link.id}>{link.label}</a>)}<a href="/careers">Careers</a><a href="#contact">Get in Touch</a></div>
      <small>© 2026 Legate Advisory</small>
    </div></footer>
    <dialog className="review" ref={sample} aria-labelledby="sample-title" onClick={e => { if (e.target === sample.current) sample.current.close(); }}>
      <div className="detail">
        <div className="service-head"><p className="overline">Illustrative Example</p><button type="button" className="close" aria-label="Close sample" onClick={() => sample.current?.close()}><X size={22}/></button></div>
        <h2 id="sample-title">Validating Migration Results</h2>
        <p>A new sales dashboard may match the original monthly total while regional figures differ. Review the regional breakdown before approving the migration.</p>
        <table>
          <caption>Monthly Sales · Sample Data in INR</caption>
          <thead><tr><th scope="col">Region</th><th scope="col">Old Report</th><th scope="col">New Report</th></tr></thead>
          <tbody>
            <tr><th scope="row">North</th><td>₹6,40,000</td><td>₹6,65,000</td></tr>
            <tr><th scope="row">South</th><td>₹5,25,000</td><td>₹5,00,000</td></tr>
          </tbody>
          <tfoot><tr><th scope="row">Total</th><td>₹11,65,000</td><td>₹11,65,000</td></tr></tfoot>
        </table>
        <div className="example">
          <h3>Validation Before Migration</h3>
          <p>₹25,000 has shifted from South to North. Review the orders, check whether each report uses the billing or delivery address, and agree on the correct rule with the sales team before running both reports again.</p>
        </div>
        <a href="#contact" className="btn primary" onClick={() => contact(serviceNames[4])}>Discuss a Report Migration</a>
      </div>
    </dialog>
    <dialog ref={dialog} aria-labelledby="service-title" onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
      <div className="detail">
        <div className="service-head"><current.Icon size={40} className="service-icon" strokeWidth={1.5}/><button className="close" aria-label="Close service details" type="button" onClick={() => dialog.current?.close()}><X size={22}/></button></div>
        <h2 id="service-title">{current.heading}</h2>
        <p>{current.description}</p>
        <ul>{current.scope.map(line => <li key={line}><Check size={18}/>{line}</li>)}</ul>
        <div className="example"><h3>Example Scenario</h3><p>{current.example}</p></div>
        <a href="#contact" onClick={() => contact(current.name)} className="btn primary">Discuss This Service</a>
      </div>
    </dialog>
  </>;
}
