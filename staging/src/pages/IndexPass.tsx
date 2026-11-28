import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import SEO from "@/components/SEO";
import SampleSongs from "@/components/landing/SampleSongs";
import Testimonials from "@/components/landing/Testimonials";
import Footer from "@/components/landing/Footer";
import { PASS_PRICE, PASS_MONTHS } from "@/lib/instantSong";
import "@/styles/pass.css";

/**
 * Strona główna: jedna oferta – pierwsza piosenka do odsłuchu za darmo, potem jedna płatność PASS_PRICE zł
 * za tę piosenkę i tworzenie kolejnych bez dopłat przez PASS_MONTHS miesięcy (zasady: supabase/functions/instant-song).
 * Poprzednia strona główna została pod /nowa (IndexV2).
 */
const Check = ({ color = "#fff", size = 13, w = 4 }: { color?: string; size?: number; w?: number }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.5l5 5L20 6.5" /></svg>
);

/** Pełne dni do 24 grudnia; 0 po Wigilii albo gdy do świąt jest dalej niż 45 dni. */
function daysToChristmasEve(now = new Date()) {
  const eve = new Date(now.getFullYear(), 11, 24).getTime();
  const d = Math.round((eve - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86400000);
  return d > 0 && d <= 45 ? d : 0;
}

const CHECKS = ["Piosenka z imieniem i Waszą historią", "Tekst do wglądu przed nagraniem", "Pop, ballada, disco polo, rock, rap i inne", "Głos kobiecy albo męski", "MP3 do pobrania i link do wysłania", "Gotowa w około 3 minuty", "Kolejne piosenki bez dopłat"];
const MOMENTS = [
  { img: "/img/pass/mm-rocznica.jpg", alt: "Para tańczy w salonie przy piosence z telefonu", tag: "Rocznica", t: "Wasz pierwszy taniec, jeszcze raz", d: "Piosenka o tym, jak się poznaliście." },
  { img: "/img/pass/mm-babcia.jpg", alt: "Babcia śmieje się przez łzy, przytulona przez wnuki z telefonem", tag: "Dzień Babci", t: "Babcia słucha i ociera łzy", d: "Od wszystkich wnuków, z ich imionami." },
  { img: "/img/pass/mm-wesele.jpg", alt: "Zaskoczona panna młoda i pan młody na weselu wśród gości", tag: "Ślub", t: "Niespodzianka, której nikt się nie spodziewał", d: "Hymn pary młodej przy całej sali." },
];
const STEPS = [
  ["Krok 1 · ok. minuty", "Opisujesz osobę i okazję", "Imię, okazja i kilka słów: co lubi, co razem przeżyliście, z czego się śmiejecie."],
  ["Krok 2 · kilkanaście sekund", "Czytasz tekst i poprawiasz, co chcesz", "Tekst piosenki widzisz przed nagraniem. Zmieniasz dowolny wers albo prosisz o zupełnie nową wersję. To nic nie kosztuje."],
  ["Krok 3", "Wybierasz styl i głos", "Pop, ballada, disco polo, rock albo rap. Głos kobiecy lub męski. Za każdym razem od nowa."],
  ["Krok 4 · 1–3 minuty", "Słuchasz, pobierasz, wysyłasz", "Fragmentu pierwszej piosenki słuchasz za darmo. Po zakupie pobierasz MP3 albo wysyłasz link prosto do obdarowanej osoby."],
];
const USES = [
  ["Urodziny mamy", "Sto lat z jej imieniem i ogrodem w zwrotce."], ["Rocznica ślubu", "Wasza historia od pierwszej randki."],
  ["Wesele przyjaciół", "Niespodzianka przed pierwszym tańcem."], ["Dzień Babci i Dziadka", "Podziękowanie od wszystkich wnuków."],
  ["Walentynki", "Coś więcej niż kwiaty i kolacja."], ["Święta", "Imiona całej rodziny przy stole."],
  ["Wieczór panieński", "Hymn przyszłej panny młodej."], ["Pożegnanie w pracy", "Od całego zespołu, z anegdotami."],
  ["Osiemnastka", "Na wejście w dorosłość, z humorem."], ["Bez okazji", "Żeby ktoś się dziś uśmiechnął."],
];
const PERKS = [
  "Cała pierwsza piosenka od razu po zapłacie", `Kolejne piosenki bez dopłat przez ${PASS_MONTHS} miesięcy`, "Każda z własnym tekstem, który czytasz przed nagraniem",
  "Wszystkie style i oba głosy", "MP3 na zawsze i link do wysłania", "Bez abonamentu, nic nie odnawia się samo",
];
const FAQ: [string, string][] = [
  ["Czy muszę płacić od razu?", `Nie. Pierwszą piosenkę tworzysz i słuchasz fragmentu za darmo. Płacisz ${PASS_PRICE} zł dopiero, gdy chcesz całą.`],
  [`Co dokładnie kupuję za ${PASS_PRICE} zł?`, `Całą pierwszą piosenkę i tworzenie kolejnych bez dopłat przez ${PASS_MONTHS} miesięcy. Płacisz raz, nie ma abonamentu.`],
  ["Ile piosenek mogę stworzyć?", "Tyle, ile potrzebujesz dla siebie i bliskich. Dostęp jest do użytku prywatnego; szczegóły są w regulaminie."],
  ["Kto śpiewa piosenkę?", "Tekst piszemy na podstawie tego, co nam opowiesz, a piosenkę nagrywamy z pomocą narzędzi sztucznej inteligencji do muzyki. Wybierasz styl i głos."],
  ["Co, jeśli tekst mi się nie spodoba?", "Poprawiasz go przed nagraniem. Po odsłuchu fragmentu możesz jeszcze zmienić tekst i nagrać piosenkę od nowa."],
  ["W jakiej formie dostanę piosenkę?", "Na stronie i w mailu: odtwarzacz, MP3 do pobrania i tekst."],
  ["Czy mogę puścić ją na weselu albo urodzinach?", "Tak. Piosenki są do prywatnego użytku: na imprezie, w rodzinie, w wiadomości do bliskiej osoby."],
];
const faqJsonLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };

const IndexPass = () => {
  const location = useLocation();
  useEffect(() => {
    if (location.hash) setTimeout(() => document.querySelector(location.hash)?.scrollIntoView({ behavior: "smooth" }), 100);
  }, [location.hash]);
  const xmas = daysToChristmasEve();
  const cta = "Stwórz pierwszą piosenkę za darmo";

  return (
    <div className="mp">
      <SEO
        title={`Piosenki na prezent bez limitu — jedna opłata ${PASS_PRICE} zł`}
        description={`Piosenka o bliskiej osobie gotowa w kilka minut. Pierwszej słuchasz za darmo, potem jedna opłata ${PASS_PRICE} zł i tworzysz, ile chcesz: urodziny, rocznica, ślub, święta.`}
        canonical="/"
        jsonLd={faqJsonLd}
      />
      <div className="mp-bar">Twórz, ile chcesz piosenek · jedna opłata <b>{PASS_PRICE} zł</b></div>
      {xmas > 0 && <div className="mp-bar2">Do Wigilii {xmas === 1 ? "został 1 dzień" : `zostało ${xmas} dni`}. Zdążysz z piosenką pod choinkę.</div>}

      <header className="mp-wrap mp-head">
        <Link to="/" className="mp-logo">
          <i><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round"><path d="M5 14v-4M9.5 18V6M14 15V9M18.5 19V5" /></svg></i>
          <span>Twoja <span>Melodia</span></span>
        </Link>
        <nav>
          <a className="hide-s" href="#jak">Jak to działa</a>
          <a className="hide-s" href="#opinie">Opinie</a>
          <a className="hide-s" href="#pytania">Pytania</a>
          <Link to="/sledz">Moje zamówienie</Link>
        </nav>
      </header>

      <main style={{ flex: 1 }}>
        <section className="mp-hero">
          <div className="mp-wrap mp-hero-in">
            <span className="mp-pill">Piosenki na prezent · po polsku · w 3 minuty</span>
            <h1>Opisujesz bliską osobę, a po chwili słyszysz <span className="mp-grad-text">piosenkę o niej.</span></h1>
            <p className="mp-lead">Urodziny mamy, rocznica, ślub przyjaciół, święta. Pierwszej piosenki słuchasz za darmo. Potem <b>jedna opłata {PASS_PRICE} zł i tworzysz, ile chcesz.</b></p>
            <div className="mp-hero-grid">
              <figure className="mp-photo" style={{ margin: 0 }}>
                <img src="/img/pass/mm-mama.jpg" alt="Mama wzruszona przy urodzinowym torcie słucha piosenki z telefonu córki" width={900} height={738} />
                <figcaption><b>Ta chwila, kiedy słyszy w piosence swoje imię i swoją historię.</b></figcaption>
              </figure>
              <div className="mp-card mp-checks">
                {CHECKS.map((c) => <div key={c}><i><Check /></i><span>{c}</span></div>)}
              </div>
            </div>
            <Link to="/stworz" className="mp-btn">{cta} <span aria-hidden="true">→</span></Link>
            <div className="mp-badges"><span>BLIK</span><span>Karta</span><span>Klarna</span><span>30 dni gwarancji zwrotu</span></div>
          </div>
        </section>

        <section className="mp-wrap mp-sec">
          <span className="mp-pill dark">Bez limitu</span>
          <h2>Twórz, ile chcesz piosenek. <span className="mp-grad-text">Płacisz tylko raz.</span></h2>
          <p className="mp-sub">Prezent kupisz w każdym sklepie. Piosenki o Waszej historii nie ma nigdzie indziej, a każda z tych chwil zdarza się tylko raz.</p>
          <div className="mp-moments">
            {MOMENTS.map((m) => (
              <figure key={m.img} className="mp-photo" style={{ margin: 0 }}>
                <img src={m.img} alt={m.alt} loading="lazy" width={900} height={738} />
                <span className="tag">{m.tag}</span>
                <figcaption><b>{m.t}</b><span>{m.d}</span></figcaption>
              </figure>
            ))}
          </div>
          <span className="mp-note">Zdjęcia poglądowe.</span>
          <div className="mp-dark mp-wrap mp-narrow">
            <h3>Policz: pięć okazji w roku</h3>
            <div className="mp-math-row"><span>5 piosenek kupowanych osobno po {PASS_PRICE} zł</span><s>{5 * PASS_PRICE} zł</s></div>
            <div className="mp-math-row total"><span>Wszystkie piosenki u nas</span><strong>{PASS_PRICE} zł</strong></div>
            <p style={{ fontSize: 13.5 }}>Szósta, dziesiąta i dwudziesta piosenka nie kosztują już nic.</p>
            <Link to="/stworz" className="mp-btn">Zacznij od pierwszej, za darmo</Link>
          </div>
        </section>

        <section className="mp-wrap mp-narrow mp-sec" id="jak">
          <h2 style={{ marginBottom: 4 }}>Jak powstaje Twoja piosenka</h2>
          <div className="mp-steps">
            {STEPS.map(([k, t, d], i) => (
              <div key={t} style={{ display: "contents" }}>
                <div className="mp-card mp-step"><i /><div><small>{k}</small><b>{t}</b><span>{d}</span></div></div>
                {i < STEPS.length - 1 && <span className="mp-line" aria-hidden="true" />}
              </div>
            ))}
          </div>
        </section>

        <SampleSongs />

        <section className="mp-wrap mp-sec">
          <h2>Okazje, na które zrobisz piosenkę</h2>
          <p className="mp-sub">Jedna okazja się kończy, kolejna jest za miesiąc. Dlatego płacisz raz.</p>
          <div className="mp-uses">{USES.map(([t, d]) => <div key={t}><b>{t}</b><span>{d}</span></div>)}</div>
        </section>

        <section className="mp-wrap mp-narrow mp-sec">
          <div className="mp-dark">
            <h2 style={{ fontSize: 27, lineHeight: 1.12 }}>Najpierw słuchasz. Dopiero potem płacisz.</h2>
            <p>Pierwszą piosenkę tworzysz bez płacenia: czytasz tekst, poprawiasz i słuchasz fragmentu. Kupujesz tylko, jeśli Ci się spodoba.</p>
            <div className="mp-vs">
              <div><b /><span>Zwykle</span><em>U nas</em></div>
              <div><b>Kiedy płacisz</b><span>z góry</span><em>po odsłuchu</em></div>
              <div><b>Ile czekasz</b><span>do jutra</span><em>ok. 3 minuty</em></div>
              <div><b>Tekst</b><span>bez wglądu</span><em>sam poprawiasz</em></div>
              <div><b>Kolejna piosenka</b><span>płacisz znowu</span><em>bez dopłat</em></div>
            </div>
          </div>
        </section>

        <div id="opinie"><Testimonials /></div>

        <section className="mp-wrap mp-narrow mp-sec">
          <div className="mp-card mp-guar">
            <i><svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#c2255c" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z" /><path d="M9 12l2 2 4-4" /></svg></i>
            <div><b>Gwarancja zwrotu pieniędzy 30 dni</b><span>Jeśli piosenka Ci się nie spodoba, napisz do nas w ciągu 30 dni od zakupu, a oddamy pieniądze. Szczegóły są w <Link to="/regulamin" style={{ color: "#c2255c", fontWeight: 600 }}>regulaminie</Link>.</span></div>
          </div>
        </section>

        <section className="mp-wrap mp-sec">
          <h2>Jedna cena. Bez abonamentu.</h2>
          <div className="mp-price" style={{ marginTop: 14 }}>
            <span className="tag">Płacisz raz</span>
            <b style={{ fontSize: 20 }}>Piosenki bez limitu</b>
            <div className="big"><strong>{PASS_PRICE} zł</strong><span>jednorazowo</span></div>
            <ul>{PERKS.map((p) => <li key={p}><Check color="#c2255c" size={20} w={3} /><span>{p}</span></li>)}</ul>
            <Link to="/stworz" className="mp-btn" style={{ minHeight: 60, fontSize: 17.5 }}>{cta}</Link>
            <small>{PASS_PRICE} zł płacisz dopiero po odsłuchu · BLIK, karta, Klarna</small>
          </div>
        </section>

        <section className="mp-wrap mp-narrow mp-sec" id="pytania" style={{ paddingBottom: 8 }}>
          <h2>Pytania</h2>
          <div className="mp-faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </section>

        <section className="mp-final">
          <div className="mp-wrap">
            <h2>Za kilka minut usłyszysz jej imię w piosence</h2>
            <Link to="/stworz" className="mp-btn">{cta}</Link>
            <p>Bez zakładania konta · płacisz dopiero po odsłuchu</p>
          </div>
        </section>
      </main>
      <Footer />
      <div className="mp-sticky">
        <div><b>Piosenki bez limitu · {PASS_PRICE} zł</b><span>pierwsza do odsłuchu za darmo</span></div>
        <Link to="/stworz">Zaczynam</Link>
      </div>
    </div>
  );
};

export default IndexPass;
