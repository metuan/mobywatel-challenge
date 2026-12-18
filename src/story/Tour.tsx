import { useLayoutEffect, useRef } from 'react';
import { CHAPTERS } from '@/story/chapters';
import { Icon } from '@/ui/icons';
import type { IconName } from '@/ui/icons';
import type { Story } from '@/app/hooks/useStory';

const scenes: [IconName, string, string, string][] = [
  ['people', 'Pomóż tacie', 'Poproś o dostęp i odpowiedz na telefonie taty.', 'member-tata'],
  ['home', 'Zgłoś przeprowadzkę', 'Wybierz urzędy i popraw jedno zgłoszenie.', 'move-1'],
  ['shield', 'Potwierdź wiek', 'Pokaż w kinie tylko 18+.', 'share-min'],
];

export function Scenes({ open }: { open: (route: string) => void }) {
  return (
    <div className="scenes">
      {scenes.map(([ic, label, description, r]) => (
        <button key={r} onClick={() => open(r)}>
          <span className="scene-icon">
            <Icon name={ic} size={22} />
          </span>
          <span className="flex-1">
            <b>{label}</b>
            <small>{description}</small>
          </span>
          <Icon name="chevron" size={18} />
        </button>
      ))}
    </div>
  );
}

export function Tour({ story, open }: { story: Story; open: (r: string) => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = dialogRef.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const end = story.tour === 'outro';
  return (
    <dialog
      className="tour"
      ref={dialogRef}
      aria-labelledby="tour-title"
      onCancel={() => story.setTour(null)}
      onClick={e => {
        if (e.target === dialogRef.current) story.setTour(null);
      }}
    >
      <div>
        <div className="tour-heading">
          <h2 id="tour-title">{end ? 'Koniec historii' : 'Odkryj mObywatela'}</h2>
          <button aria-label="Zamknij" onClick={() => story.setTour(null)}>
            <Icon name="x" size={21} />
          </button>
        </div>
        {!end && !story.guided && (
          <p className="tour-intro">
            Przejdź z Anną przez 13 rozdziałów. Niebieska wskazówka pokaże Ci każdy kolejny krok.
          </p>
        )}
        <div className="tour-options">
          <button onClick={() => story.goChap(0)}>{end ? 'Zobacz od początku' : 'Zacznij historię'}</button>
          <button onClick={story.explore}>{story.guided ? 'Zakończ przewodnik' : 'Rozejrzyj się'}</button>
        </div>
        <div className="mobile-scenes">
          <Scenes open={open} />
        </div>
        <h3>Rozdziały</h3>
        <div className="chapter-list">
          {CHAPTERS.map((ch, k) => (
            <button
              key={ch.t}
              aria-current={story.guided && story.chap === k ? 'step' : undefined}
              onClick={() => story.goChap(k)}
            >
              <span>{String(k + 1).padStart(2, '0')}</span>
              {ch.t}
            </button>
          ))}
        </div>
        <p>Niezależna koncepcja na mObywatel Challenge. Dane są fikcyjne.</p>
      </div>
    </dialog>
  );
}
