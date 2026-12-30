import { useState } from "react";
export const catalog =
  "ring kiss_drop pendant tennis cuff stud eternity dome fleur signet chain alba lune nora halo elan astrid"
    .split(" ")
    .map((id, i) => ({
      id,
      active: true,
      stock: 8,
      name: "Kiss Oval Ring|Kiss Drop Earrings|Sola Pendant|Lumière Tennis Bracelet|Arc Cuff|Lyra Studs|Kiss Eternity Ring|Forma Dome Ring|Fleur Pendant|Nord Signet Ring|Havn Chain Bracelet|Alba Pavé Hoops|Lune Huggies|Nora Studs|Halo Hoops|Élan Diamond Drops|Astrid Studs".split(
        "|",
      )[i],
      category:
        [
          "Rings",
          "Earrings",
          "Necklaces",
          "Bracelets",
          "Bracelets",
          "Earrings",
          "Rings",
          "Rings",
          "Necklaces",
          "Rings",
          "Bracelets",
        ][i] || "Earrings",
      price: [
        1290, 1890, 790, 2450, 2200, 680, 1490, 890, 1150, 1590, 2690, 980, 460,
        690, 890, 1480, 2250,
      ][i],
      description:
        "Oval-cut diamond · Lab-grown|1.00 ct · Lab-grown · Pear|Round-cut diamond|Round brilliant diamonds|Baguette-cut diamonds|Round brilliant diamonds|Pavé-set diamonds|Polished gold|Marquise-cut diamonds|Brushed gold & diamond|Brushed gold links|Pavé-set diamonds|Polished gold|0.50 ct · Lab-grown · Oval|0.20 ct · Natural · Round|0.80 ct · Natural · Round|1.00 ct · Natural · Emerald".split(
          "|",
        )[i],
      metal:
        i === 16
          ? "Platinum"
          : i === 13
            ? "14K rose gold"
            : i === 2
              ? "14K white gold"
              : i === 15
                ? "18K white gold"
                : [3, 4, 7, 9, 14].includes(i)
                  ? "18K yellow gold"
                  : "14K yellow gold",
    }));
export const pic = (id, alt = "") => <img src={"/" + id + ".jpg"} alt={alt} />;
export function Trust() {
  return (
    <div className="wide trust">
      {[
        ["Certified diamonds", "IGI / GIA grading"],
        ["Insured delivery", "Delivery options"],
        ["Secure payment", "Protected checkout"],
        ["Care & returns", "View returns policy"],
        ["Personal concierge", "Private assistance"],
      ].map(([a, b]) => (
        <div key={a}>
          {a}
          <small>{b}</small>
        </div>
      ))}
    </div>
  );
}
export function Cats({ go, title = "Find your next forever piece", home }) {
  return (
    <div className="categories">
      <div className="heading">
        <div>
          <h2>{title}</h2>
          {home && <p>Explore jewellery by category.</p>}
        </div>
        <button onClick={() => go("All jewellery")}>
          View all jewellery　→
        </button>
      </div>
      <div className="tiles">
        {[
          "Rings",
          "Earrings",
          "Necklaces",
          "Bracelets",
          "Men’s jewellery",
          "KISS Collection",
        ].map((c, i) => (
          <button key={c} onClick={() => go(c)}>
            {pic(
              ["ring", "drop", "pendant", "tennis", "signet", "eternity"][i],
            )}
            <span>
              {c}
              <b>→</b>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
export function FAQ({ data }) {
  return data.map(([q, a], i) => (
    <details key={q} open={i === 0}>
      <summary>{q}</summary>
      <p>{a}</p>
    </details>
  ));
}
export function Home({ go, list, grid, recent }) {
  const [tab, T] = useState("New arrivals"),
    [slide, S] = useState(0);
  const ids =
    tab === "Recently viewed"
      ? recent
      : tab === "Best sellers"
        ? ["eternity", "alba", "fleur", "dome"]
        : ["ring", "kiss_drop", "pendant", "tennis"];
  const curated = ids
    .map((id) => list.find((p) => p.id === id && p.active))
    .filter(Boolean);
  const displayed =
    tab === "Recently viewed"
      ? curated
      : curated.length
        ? curated
        : list
            .filter((p) => p.active)
            .sort(
              (a, b) =>
                Number(!!b.erp_listing?.featured) -
                Number(!!a.erp_listing?.featured),
            )
            .slice(0, 4);
  return (
    <>
      <div className="wide campaign">
        <div>
          <small>THE KISS COLLECTION</small>
          <h1>
            Made to be
            <br />
            close to you.
          </h1>
          <p>
            Fine diamonds, considered design and pieces made to be worn for a
            lifetime.
          </p>
          <button className="light" onClick={() => go("KISS Collection")}>
            Explore the collection　→
          </button>
          <br />
          <button
            className="counter"
            aria-label="Next campaign image"
            onClick={() => S((slide + 1) % 3)}
          >
            0{slide + 1} / 03　　 ━━━━━━
          </button>
        </div>
        {pic(["campaign", "ring_life", "ear_life"][slide], "KISS Collection")}
      </div>
      <Trust />
      <Cats home go={go} />
      <div className="edit">
        <div className="heading">
          <h2>The jewellery edit</h2>
          <div className="tabs">
            {["New arrivals", "Best sellers", "Recently viewed"].map((x) => (
              <button key={x} aria-pressed={tab === x} onClick={() => T(x)}>
                {x}
              </button>
            ))}
            <button onClick={() => go("All jewellery")}>Shop all →</button>
          </div>
        </div>
        {!ids.length && <p>Open a piece to see it here.</p>}
        {grid(displayed)}
      </div>
      <div className="wide story">
        <div>
          <small>CUSTOM JEWELLERY</small>
          <h2>
            From your story
            <br />
            to a lasting piece.
          </h2>
          <p>
            Work with our atelier to choose the diamond, setting and precious
            metal. Every detail is considered with you.
          </p>
          <button className="light" onClick={() => go("Custom jewellery")}>
            Start bespoke design
          </button>
          <br />
          <button onClick={() => go("Private consultation")}>
            Book a private consultation　→
          </button>
        </div>
        {pic("craft")}
      </div>
      <div className="wide process">
        <h2>Your design, brought to life</h2>
        <p>A simple path from first conversation to your finished jewellery.</p>
        <div className="grid">
          {[
            [
              "diamond",
              "Choose your diamond",
              "Explore shapes, origin and carat weight.",
            ],
            ["ring", "Select the metal", "Choose white, yellow or rose gold."],
            [
              "eternity",
              "Define the setting",
              "Refine the proportions and design.",
            ],
            [
              "craft",
              "Review your proposal",
              "Approve your personal design with our atelier.",
            ],
          ].map(([img, title, text], i) => (
            <div key={img}>
              {pic(img)}
              <small>STEP {i + 1}</small>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="reading" id="guide">
        {pic("diamond")}
        <div>
          <small>THE DIAMOND GUIDE</small>
          <h2>Reading the light</h2>
          <p>
            Understand what gives a diamond its brilliance. Compare diamond
            origins, learn the four Cs, and verify your grading report.
          </p>
          {[
            [
              "Natural or lab-grown?",
              "Natural diamonds form in the earth. Lab-grown diamonds are created in a controlled environment.",
            ],
            [
              "Cut, colour, clarity & carat",
              "Cut affects light return, colour measures tint, clarity describes inclusions and carat measures weight.",
            ],
            [
              "Independent diamond verification",
              "Enter the report number with the issuing laboratory and compare the details with your diamond.",
            ],
          ].map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
          <a
            href="https://www.igi.org/verify-your-report/"
            target="_blank"
            rel="noreferrer"
          >
            Verify IGI report　↗
          </a>
          <a
            href="https://www.gia.edu/report-check-landing"
            target="_blank"
            rel="noreferrer"
          >
            Verify GIA report　↗
          </a>
        </div>
      </div>
      <div className="wide support">
        <div>
          <h3>Questions about your diamond or jewellery?</h3>
          <p>
            Our concierge can help you compare pieces or plan a private
            appointment.
          </p>
        </div>
        <button className="cta" onClick={() => go("Concierge")}>
          Speak with concierge　→
        </button>
        <button onClick={() => go("Contact us")}>Contact us</button>
      </div>
    </>
  );
}
export function Bottom({ go, compact = false }) {
  return (
    <footer className={"bottom" + (compact ? " cu-compact-footer" : "")}>
      <div className="links">
        <div>
          <h3>Letters from DETARA</h3>
          <p>New pieces, atelier stories and private previews.</p>
          <button onClick={() => go("Newsletter enquiry")}>
            Email address　　　 Subscribe　→
          </button>
        </div>
        {[
          [
            "SHOP",
            "All jewellery",
            "KISS Collection",
            "New arrivals",
            "Best sellers",
            "Custom jewellery",
            "Saved pieces",
          ],
          [
            "CLIENT CARE",
            "Speak with concierge",
            "Private consultation",
            "Delivery & returns",
            "Warranty & repairs",
            "Jewellery care",
            "Track an order",
          ],
          [
            "DISCOVER",
            "About DETARA",
            "Journal",
            "Diamond guide",
            "Grading reports",
            "Ring size guide",
            "FAQs",
          ],
        ].map(([t, ...items]) => (
          <div key={t}>
            <small>{t}</small>
            {items.map((x) => (
              <button
                key={x}
                onClick={() => {
                  if (
                    ["Diamond guide", "Grading reports", "Journal"].includes(x)
                  ) {
                    go("Home");
                    requestAnimationFrame(() =>
                      document.querySelector("#guide")?.scrollIntoView(),
                    );
                  } else
                    go(
                      {
                        "Track an order": "Orders",
                        "Saved pieces": "Wishlist",
                        "Best sellers": "All jewellery",
                        "New arrivals": "All jewellery",
                        "Ring size guide": "ring",
                      }[x] || x,
                    );
                }}
              >
                {x}
              </button>
            ))}
          </div>
        ))}
      </div>
      {!compact && (
        <button className="word" onClick={() => go("Home")}>
          DETARA
        </button>
      )}
      <div className="legal">
        <span>© DETARA 2026</span>
        <span>Privacy policy</span>
        <span>Terms & conditions</span>
        <span>Cookies</span>
        <span>Currency · GBP £</span>
        <span>Card payment / GBP</span>
      </div>
    </footer>
  );
}
