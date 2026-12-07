// src/components/Seo.jsx
//
// Gives every page its own title and description for Google and for link previews
// (Facebook, LinkedIn, WhatsApp...). Edit the text for any page in PAGES below.
// The default text for the home page also lives in index.html.

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://artxdevllc.com';
const BRAND = 'ARTX Dev';

const PAGES = {
  '/': {
    title: 'ARTX Dev | Web Design, Development & AI Automation – Nepal & USA',
    description:
      'ARTX Dev builds premium websites, web apps, mobile apps and AI automation for growing businesses. Senior design and development teams in Nepal and the USA.',
  },
  '/about': {
    title: `About Us | ${BRAND} – Web Studio in Nepal & the USA`,
    description:
      'Meet ARTX Dev: a small, senior web design and development studio with offices in Lalitpur, Nepal and Sheridan, Wyoming. Our mission, story and the way we work.',
  },
  '/services': {
    title: `Services & Pricing | ${BRAND} – Websites, Apps, SEO & AI`,
    description:
      'Website design, web development, web apps, mobile apps, SEO, hosting & maintenance and AI automation. Clear packages and pricing from ARTX Dev.',
  },
  '/portfolio': {
    title: `Portfolio | ${BRAND} – Websites & Apps We've Built`,
    description:
      'See websites, online stores and web apps ARTX Dev has designed and built for businesses in the USA and beyond.',
  },
  '/contact': {
    title: `Contact Us | ${BRAND} – Start Your Project`,
    description:
      'Tell us about your project. Contact ARTX Dev in the USA or Nepal by form, email or phone – we reply within 24 hours.',
  },
  '/team': {
    title: `Our Team | ${BRAND} – The People Behind Every Pixel`,
    description:
      'Meet the designers, developers and strategists at ARTX Dev – a small, senior team working across Nepal and the USA.',
  },
  '/book-meeting': {
    title: `Book a Meeting | ${BRAND} – Free Consultation`,
    description:
      'Book a free video or phone consultation with ARTX Dev. Pick a time that suits you and talk to the people who will build your project.',
  },
  '/privacy': {
    title: `Privacy Policy | ${BRAND}`,
    description: 'How ARTX Dev collects, uses and protects your personal information.',
  },
  '/terms': {
    title: `Terms & Conditions | ${BRAND}`,
    description: 'The terms and conditions for using the ARTX Dev website and services.',
  },
  '/sms': {
    title: `SMS Terms | ${BRAND}`,
    description: 'Terms for receiving SMS messages from ARTX Dev.',
  },
};

// create the <meta>/<link> tag if it's missing, then set its value
const setTag = (selector, create, attr, value) => {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
};
const meta = (key, value, attr = 'name') =>
  setTag(`meta[${attr}="${key}"]`, () => {
    const m = document.createElement('meta');
    m.setAttribute(attr, key);
    return m;
  }, 'content', value);

const Seo = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
    const page = PAGES[path] || PAGES['/'];
    const url = SITE_URL + (path === '/' ? '/' : path);

    document.title = page.title;
    meta('description', page.description);
    meta('og:title', page.title, 'property');
    meta('og:description', page.description, 'property');
    meta('og:url', url, 'property');
    meta('twitter:title', page.title);
    meta('twitter:description', page.description);
    setTag('link[rel="canonical"]', () => {
      const l = document.createElement('link');
      l.setAttribute('rel', 'canonical');
      return l;
    }, 'href', url);
  }, [pathname]);

  return null;
};

export default Seo;
