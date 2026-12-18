import { BEATS, CHAPTERS, beatOf } from '@/story/chapters';
import { Icon } from '@/ui/icons';
import type { Persona } from '@/types';

export function StoryPanel({
  i,
  route,
  go,
  step,
  lastBeat = 0,
}: {
  i: number;
  route: string;
  go: (r: string, p?: Persona) => void;
  step: (d: number) => void;
  lastBeat?: number;
}) {
  const ch = CHAPTERS[i];
  const beats = BEATS[i];
  const here = beatOf(i, route);
  const cur = here < 0 ? lastBeat : here;
  return (
    <div className="story" key={i}>
      <div className="story-index">
        Rozdział {i + 1} z {CHAPTERS.length} · {ch.when}
      </div>
      <h2>{ch.t}</h2>
      <p>{ch.hook}</p>
      <p>{ch.proposal}</p>
      <ol className="beats">
        {beats.map(([r, t], j) => (
          <li key={r}>
            <button
              aria-current={cur === j ? 'step' : undefined}
              onClick={() => go(r, r.startsWith('easy') ? 'tata' : ch.p)}
            >
              <span>{j < cur ? <Icon name="check" size={15} /> : j + 1}</span>
              <span>{j === cur && here < 0 ? 'Wróć do tego kroku' : t}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="st-nav">
        <button disabled={i === 0} onClick={() => step(-1)} aria-label="Poprzedni rozdział">
          <Icon name="left" size={19} />
        </button>
        <button className="st-next" onClick={() => step(1)}>
          {i < CHAPTERS.length - 1 ? 'Następny rozdział' : 'Zakończ historię'}
          <Icon name="chevron" size={17} />
        </button>
      </div>
      {ch.x.length > 0 && (
        <div className="related">
          {ch.x.map(([t, r]) => (
            <button key={t} onClick={() => go(r, r.startsWith('easy') ? 'tata' : ch.p)}>
              {t}
            </button>
          ))}
        </div>
      )}
      <details>
        <summary>Jak jest dziś?</summary>
        <p>{ch.today}</p>
      </details>
    </div>
  );
}
