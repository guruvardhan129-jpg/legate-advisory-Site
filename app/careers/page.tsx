import Brand from "../brand";
import CareerForm from "./form";
export const metadata={title:"Careers | Legate Advisory",description:"Express interest in future remote-first opportunities with Legate Advisory."};
export default function Careers(){
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className="site-header"><div className="wrap header-inner"><Brand/><div className="career-nav"><a href="/">Home</a><a href="/#services">Services</a><a href="/#contact" className="btn dark small header-contact">Get in Touch</a></div></div></header>
    <main id="main">
      <section className="career-hero"><div className="wrap"><p className="overline">Careers · Remote-First</p><h1>Build What Comes Next<span>.</span></h1><p>Explore future opportunities in modern reporting, data engineering and IT services with Legate Advisory.</p></div></section>
      <section className="section career-section"><div className="wrap split">
        <div className="about-copy"><p className="overline">Work With Us</p><h2>Grow With Legate Advisory<span>.</span></h2><p>We value problem-solving, clear communication and quality work. Our remote-first approach supports collaboration and practical solutions.</p><p>Register your interest in future opportunities. This expression of interest does not represent an active vacancy or guarantee employment.</p><p>Your résumé will be submitted privately. Please exclude identification numbers, financial details and other sensitive information.</p></div>
        <CareerForm/>
      </div></section>
    </main>
    <footer><div className="wrap footer-inner"><Brand/><div className="footer-links"><a href="/">Home</a><a href="/#services">Services</a><a href="/#contact">Get in Touch</a></div><small>© 2026 Legate Advisory</small></div></footer>
  </>;
}
