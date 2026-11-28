import { useCallback, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Loader2, Plus, Music } from "lucide-react";
import SEO from "@/components/SEO";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { songApi, type PassView } from "@/lib/instantSong";

/**
 * /moje-piosenki/:id?t=… – panel nielimitowanego dostępu. Kluczem jest link do opłaconej piosenki (id + token),
 * bez logowania. Nowe piosenki powstają w tym samym kreatorze (/stworz?pass=…&t=…) i nie wymagają płatności.
 */
const LABEL: Record<string, string> = { gotowa: "Gotowa", tekst: "Czeka na Twój tekst", powstaje: "Powstaje…" };

const SongPass = () => {
  const { id = "" } = useParams();
  const [params] = useSearchParams();
  const token = params.get("t") || "";
  const [pass, setPass] = useState<PassView | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try { setPass(await songApi<PassView>("pass", { id, token })); } catch (e) { setError((e as Error).message); }
  }, [id, token]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (!pass?.songs.some((s) => s.state === "powstaje")) return;
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, [pass, load]);

  const until = pass ? new Date(pass.until).toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" }) : "";
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO title="Twoje piosenki" description="Panel nielimitowanego dostępu do piosenek" noindex />
      <Navbar />
      <main className="flex-1 container max-w-xl py-8 md:py-12 space-y-8">
        {error && <div className="text-center py-16 space-y-3"><h1 className="text-2xl font-bold">Nie znaleźliśmy panelu</h1><p className="text-muted-foreground">{error} Otwórz link z maila albo napisz: twojamelodia@proton.me</p></div>}
        {!error && !pass && <div className="flex justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}
        {pass && (
          <>
            <section className="rounded-3xl border border-border bg-card p-6 text-center space-y-4 shadow-lg">
              <p className="text-sm font-bold uppercase tracking-wider text-primary">Piosenki bez limitu</p>
              {pass.active ? (
                <>
                  <h1 className="text-3xl font-bold leading-tight">Dla kogo dziś piosenka?</h1>
                  <p className="text-muted-foreground">Urodziny, rocznica, ślub, święta albo bez okazji. Tworzysz bez dopłat do {until}.</p>
                  {pass.leftToday > 0 ? (
                    <Button asChild className="w-full rounded-full h-14 text-base font-bold">
                      <Link to={`/stworz?pass=${id}&t=${token}`}><Plus className="h-5 w-5 mr-1" /> Nowa piosenka</Link>
                    </Button>
                  ) : (
                    <p className="font-semibold" role="status">Dziś powstało już sporo piosenek. Kolejną stworzysz jutro.</p>
                  )}
                  <p className="text-xs text-muted-foreground">Zapisz tę stronę w zakładkach. Link masz też w mailu po zakupie.</p>
                </>
              ) : (
                <>
                  <h1 className="text-3xl font-bold leading-tight">Twój dostęp się skończył</h1>
                  <p className="text-muted-foreground">Piosenki, które już masz, zostają z Tobą. Znajdziesz je poniżej.</p>
                </>
              )}
            </section>
            <section className="space-y-3">
              <h2 className="text-xl font-bold">Twoje piosenki</h2>
              {pass.songs.map((s) => (
                <Link key={s.id} to={s.link} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 hover:border-primary/50 transition-colors">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><Music className="h-5 w-5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold truncate">{s.title || `Piosenka dla: ${s.recipientName}`}</span>
                    <span className="block text-sm text-muted-foreground truncate">{[s.recipientName, s.genre].filter(Boolean).join(" · ")}</span>
                  </span>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${s.state === "gotowa" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>{LABEL[s.state] || s.state}</span>
                </Link>
              ))}
            </section>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default SongPass;
