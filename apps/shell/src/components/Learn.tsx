import { COMPARE, CONCEPTS, QA } from '../content'
import { Diagram } from './Diagram'
import { startTour } from './Tour'

export function Learn({ hidden }: { hidden: boolean }) {
  return (
    <main className="learn" hidden={hidden}>
      <h1>What is a micro frontend?</h1>
      <p className="lede">
        One web app, split into smaller apps that separate teams build and deploy on their own. A thin shell puts
        them together in the browser, so users see a single product.
      </p>
      <div className="learn-cta">
        <button className="btn" onClick={() => startTour(0)}>
          Walk me through the live store
        </button>
      </div>

      <section aria-labelledby="l-picture">
        <h2 id="l-picture">The idea in one picture</h2>
        <figure className="figure">
          <Diagram tone="light" />
          <figcaption>
            This is the store you are looking at. Solid arrows load an app from its own URL at runtime. The arc is
            the event channel the apps use to talk, and it is live: add a product and watch a dot travel.
          </figcaption>
        </figure>
      </section>

      <section aria-labelledby="l-compare">
        <h2 id="l-compare">Why teams do it</h2>
        <div className="compare">
          <div className="col col-mono">
            <h3>One big frontend</h3>
            <ul>
              {COMPARE.monolith.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <div className="col col-micro">
            <h3>Micro frontends</h3>
            <ul>
              {COMPARE.micro.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="price">{COMPARE.price}</p>
      </section>

      <section aria-labelledby="l-how">
        <h2 id="l-how">How this store does it</h2>
        <ul className="concepts">
          {CONCEPTS.map((c) => (
            <li key={c.title}>
              <div>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
                <code>{c.where}</code>
              </div>
              <button className="btn btn-outline" onClick={() => startTour(c.step)}>
                See it live
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="l-qa">
        <h2 id="l-qa">Questions interviewers ask</h2>
        <div className="qa">
          {QA.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  )
}
