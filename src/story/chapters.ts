import type { Persona } from '@/types';
/* ---------- One story: a week in the life of the Nowicki family ----------
   Each chapter is And-But-Therefore: a concrete moment (hook), how it works today (but), how it works in the new app (therefore). */
/** One chapter of the guided story, told as And-But-Therefore. */
export interface Chapter {
  /** Title. */
  t: string;
  /** Life area shown above the title (Dom, Auto, Zdrowie...). */
  when: string;
  /** The concrete moment that opens the chapter. */
  hook: string;
  /** How this works today. */
  today: string;
  /** How it works in the new app. */
  proposal: string;
  /** What to try on the phone. */
  tr: string;
  /** Whose phone we are looking at. */
  p: Persona;
  /** Routes that belong to this chapter; the first one opens it. */
  r: string[];
  /** "Zobacz też" links: label and route. */
  x: [string, string][];
}

/**
 * A step inside a chapter: the route it happens on, what happens, what to tap, and which element
 * the coach mark points at (a selector, or `~text` to match a button by its label).
 */
export type Beat = [route: string, text: string, action?: string, target?: string | string[]];

const CH = (
  t: string,
  when: string,
  hook: string,
  today: string,
  proposal: string,
  tr: string,
  p: Persona,
  r: string[],
  x: [string, string][] = [],
): Chapter => ({ t, when, hook, today, proposal, tr, p, r, x });

export const CHAPTERS = [
  CH(
    'Poznaj Annę',
    'Codzienność',
    'Rano, zanim Anna wyjdzie do pracy.',
    'Terminy rodziny są rozrzucone po e-mailach, listach, SMS-ach i kilku państwowych serwisach.',
    'Jeden ekran pokazuje, co jest pilne dziś, dla całej rodziny. Najpilniejsze jest na górze.',
    'Otwórz profil Anny.',
    'anna',
    ['today', 'profile'],
  ),
  CH(
    'Dokument zawsze przy sobie',
    'Codzienność',
    'Przy kasie trzeba potwierdzić, że Anna jest pełnoletnia.',
    'Pokazujesz cały dowód, a z nim adres i PESEL, choć wystarczy informacja o wieku.',
    'Anna pokazuje tylko to, co trzeba. Karta żyje, tyka na niej zegar, więc zrzut ekranu jej nie podrobi.',
    'Dotknij karty, aby odwrócić ją na kod QR.',
    'anna',
    ['doc-id', 'docs', 'share-min', 'share-city', 'eu', 'lost', 'issued'],
    [
      ['Pokaż tylko 18+', 'share-min'],
      ['Dokumenty od wystawcy', 'issued'],
      ['Zgubiony portfel', 'lost'],
    ],
  ),
  CH(
    'Przeprowadzka',
    'Dom',
    'Nowiccy odbierają klucze do mieszkania na Długiej.',
    'Gmina, NFZ, biuro wyborcze i wydział komunikacji to cztery miejsca, cztery formularze i cztery razy ten sam adres.',
    'Anna podaje nowy adres raz. Aplikacja przygotowuje wszystkie zgłoszenia i wysyła je dopiero, gdy Anna je zatwierdzi.',
    'Przejdź cztery kroki i potwierdź na końcu.',
    'anna',
    ['move-1', 'move-2', 'move-3', 'move-done', 'matters'],
  ),
  CH(
    'Samochód',
    'Auto',
    'Za 12 dni kończy się OC Toyoty.',
    'O końcu polisy przypomina ubezpieczyciel, o mandacie list, a o punktach karnych nikt.',
    'Wszystko o aucie jest w jednej karcie: OC za 12 dni, mandat do zapłaty i punkty karne.',
    'Zapłać mandat albo sprawdź przegląd.',
    'anna',
    ['car', 'car-sell', 'case-meld'],
    [['Sprzedaż auta', 'car-sell']],
  ),
  CH(
    'Nowe dziecko',
    'Rodzina',
    'Rodzi się Julia, druga córka Nowickich.',
    'Akt urodzenia, PESEL, 800+ i NFZ to cztery osobne wnioski.',
    'To jeden pakiet, który rodzice podpisują raz, jeszcze w szpitalu.',
    'Wypełnij pakiet i zobacz, co dzieje się dalej.',
    'anna',
    ['baby-1', 'baby-2', 'baby-3', 'baby-done', 'p800', 'benefits'],
  ),
  CH(
    'Zdrowie Zosi',
    'Zdrowie',
    'Pediatra słyszy u Zosi szmer serca i wystawia skierowanie.',
    'Dzwonisz do kolejnych poradni i słyszysz, że najbliższy termin jest za pół roku.',
    'Aplikacja pokazuje wolne terminy w okolicy i pilnuje poczekalni. W tym samym miejscu są szczepienia i paszport Zosi.',
    'Zarezerwuj wizytę.',
    'anna',
    [
      'visit-1',
      'visit-2',
      'visit-3',
      'visit-4',
      'member-zosia',
      'member-julia',
      'school',
      'vacc',
      'renew-pass',
      'consent2',
      'member-tomasz',
    ],
    [
      ['Szkoła', 'school'],
      ['Paszport i zgoda obojga rodziców', 'renew-pass'],
      ['Szczepienia', 'vacc'],
    ],
  ),
  CH(
    'Pismo z urzędu',
    'Urzędy',
    'W skrzynce leży pismo z urzędu skarbowego.',
    'To trzy strony urzędowego języka i termin na odpowiedź, którego nie widać od razu.',
    'Anna robi zdjęcie. Asystent tłumaczy pismo prostym językiem i szykuje odpowiedź, którą Anna sama zatwierdza.',
    'Zrób zdjęcie pisma i zapytaj asystenta.',
    'anna',
    ['letter-1', 'letter-2', 'letter-3', 'assistant', 'taxes'],
    [
      ['Podatki i zwrot', 'taxes'],
      ['Asystent', 'assistant'],
    ],
  ),
  CH(
    'Alarm',
    'Bezpieczeństwo',
    'Alert RCB: alarm powietrzny w Krakowie.',
    'SMS mówi, że jest zagrożenie. Nie mówi, dokąd iść ani gdzie teraz jest Zosia.',
    'mObywatel dokłada do alertu najbliższy schron i to, czy bliscy są bezpieczni. Lokalizacja jest udostępniana tylko na czas alarmu.',
    'Obserwuj ekran blokady, a potem otwórz aplikację.',
    'anna',
    [
      'lock',
      'alert-red',
      'alert-watch',
      'alert-shelter',
      'alert-guide',
      'family-map',
      'alert-safe',
      'alert-clear',
      'safety',
      'places',
      'plan',
      'ice',
      'medical-id',
    ],
    [
      ['Mapa rodziny', 'family-map'],
      ['Karta ratunkowa', 'ice'],
      ['Plan kryzysowy', 'plan'],
    ],
  ),
  CH(
    'Po zdarzeniu',
    'Bezpieczeństwo',
    'Po nawałnicy w Krakowie woda zalała mieszkanie Nowickich.',
    'Trzeba pisać do urzędu miasta, wysyłać zdjęcia e-mailem i wydzwaniać o oględziny.',
    'Zdjęcia i opis trafiają w jednym zgłoszeniu do urzędu miasta, a postęp i termin oględzin widać na osi czasu.',
    'Dodaj zdjęcia i wyślij zgłoszenie.',
    'anna',
    ['damage-1', 'damage-2', 'damage-3', 'alert-damage'],
  ),
  CH(
    'Tata, 71 lat',
    'Dostępność',
    'Stanisław ma 71 lat i rzadko korzysta z aplikacji.',
    'Każda sprawa to wizyta w urzędzie albo telefon do córki w Krakowie.',
    'Ma wersję prostą: duże przyciski, jedną decyzję na ekranie i odczyt na głos. Anna pomaga mu z daleka, ale widzi tylko to, na co tata się zgodził.',
    'Poproś o dostęp do terminów i odpowiedz jako tata.',
    'anna',
    ['member-tata', 'easy', 'easy-approve', 'easy-doc', 'easy-rx', 'easy-call', 'easy-voice', 'pjm'],
    [
      ['Tłumacz PJM', 'pjm'],
      ['Tryb prosty taty', 'easy'],
    ],
  ),
  CH(
    'Kalendarz rodziny',
    'Rodzina',
    'Niedziela. Anna planuje kolejny tydzień.',
    'Każdy w rodzinie ma osobne konta, terminy i hasła, a pomoc wymaga pełnomocnictwa na papierze.',
    'Wspólny kalendarz, plan kryzysowy i jasne zasady: kto co widzi i do kiedy.',
    'Zajrzyj do kalendarza i uprawnień.',
    'anna',
    ['family', 'calendar', 'invite', 'consents'],
    [
      ['Zaproś bliskiego', 'invite'],
      ['Uprawnienia', 'consents'],
    ],
  ),
  CH(
    'Głos',
    'Obywatelskość',
    'Sobota na Rynku. Wolontariuszka zbiera podpisy pod projektem ustawy.',
    'Kartka na podkładce: imię, nazwisko, PESEL i adres, które może sfotografować każdy. Na listach trafiają się nawet zmarli.',
    'Anna przykłada telefon do telefonu wolontariuszki i potwierdza twarzą. Komitet widzi tylko „1 ważny podpis, Kraków”.',
    'Zbliż telefony i podpisz.',
    'anna',
    ['sign-1', 'sign-2', 'sign-3', 'sign-list', 'easy-sign'],
  ),
  CH(
    'Zaufanie',
    'Prywatność',
    'Anna chce wiedzieć, kto sprawdzał jej dane.',
    'Nie wiadomo, kto i kiedy sprawdzał ich dane ani na ilu urządzeniach są zalogowani.',
    'Anna widzi każde sprawdzenie swoich danych, wszystkie urządzenia i ostrzeżenia przed oszustwami.',
    'Sprawdź, kto ostatnio pytał o dane Anny.',
    'anna',
    ['access-log', 'devices', 'scam', 'signin', 'offline', 'roadmap', 'about'],
    [
      ['Urządzenia', 'devices'],
      ['Ochrona przed oszustami', 'scam'],
      ['Działa bez internetu', 'offline'],
    ],
  ),
];

export const chapterOf = (r: string) => CHAPTERS.findIndex(ch => ch.r.includes(r));

export const BEATS: Beat[][] = [
  [
    [
      'today',
      'Pod dowodem Anna widzi mandat płatny jutro. Inicjały AN otwierają jej profil.',
      'Dotknij AN obok powitania.',
      '.avatar-btn',
    ],
    ['profile', 'W profilu sprawdzisz logowanie twarzą, zgody i urządzenia.'],
  ],
  [
    [
      'doc-id',
      'Dowód żyje: zegar tyka, a światło przesuwa się po karcie. Zrzut ekranu tego nie podrobi.',
      'Dotknij karty, a potem „Pokaż do sprawdzenia”.',
      ['.flipwrap .doc', '~Pokaż do sprawdzenia'],
    ],
    [
      'share-min',
      'Wystarczy potwierdzić pełnoletność, więc Anna pokazuje tylko to: bez imienia, adresu i PESEL.',
      'Potwierdź wiek i wybierz portfel UE.',
      ['[data-share]', '[data-eu]'],
    ],
    [
      'eu',
      'Wiosną, w Lizbonie, ta sama karta działa jako europejski portfel. Wypożyczalnia dostaje trzy fakty i nic więcej.',
      'Dotknij „Zbliż telefony”.',
      '~Zbliż telefony',
    ],
  ],
  [
    ['move-1', 'Anna wpisuje nowy adres raz. Reszta danych przychodzi z rejestrów.', 'Dotknij „Dalej”.'],
    [
      'move-2',
      'Aplikacja wie, które urzędy trzeba zawiadomić. Anna tylko odznacza to, czego nie chce.',
      'Dotknij „Pokaż podgląd”.',
    ],
    [
      'move-3',
      'Przed wysłaniem Anna widzi każde zgłoszenie. Nic nie wyjdzie bez jej zgody.',
      'Dotknij „Potwierdź” i zatwierdź.',
    ],
    [
      'move-done',
      'Każdy urząd ma własny status. Jeśli wybrano auto, uzupełnij numer lokalu tylko dla tego zgłoszenia.',
    ],
  ],
  [
    [
      'car',
      'Polisa, przegląd, punkty karne i mandat są w jednej karcie auta.',
      'Zapłać mandat, a potem dotknij „Sprzedaję ten samochód” na dole.',
      ['.mini', '~Sprzedaję ten samochód'],
    ],
    ['car-sell', 'Sprzedaż auta to jedno zgłoszenie zamiast wizyty w wydziale komunikacji.'],
  ],
  [
    ['baby-1', 'Szpital już zgłosił narodziny. Rodzice wybierają tylko imię.', 'Dotknij „Dalej”.'],
    [
      'baby-2',
      'Jeden pakiet zamiast czterech wniosków: akt urodzenia, PESEL, 800+ i NFZ.',
      'Dotknij „Pokaż podgląd”.',
    ],
    [
      'baby-3',
      'Pakiet podpisują oboje rodzice. Tomasz dostaje prośbę na swój telefon.',
      'Poproś Tomasza o zgodę, a potem potwierdź.',
    ],
    ['baby-done', 'Julia ma PESEL, a 800+ jest w drodze.'],
  ],
  [
    ['visit-1', 'Pediatra wystawił e-skierowanie. Aplikacja już je widzi.', 'Dotknij „Zarezerwuj wizytę”.'],
    [
      'visit-2',
      'Najbliższe wolne terminy w okolicy, od razu z odległością.',
      'Wybierz termin i dotknij „Dalej”.',
    ],
    [
      'visit-3',
      'Jeśli zwolni się wcześniejszy termin, poczekalnia przeniesie wizytę. Tylko za zgodą Anny.',
      'Dotknij „Potwierdź”.',
    ],
    ['visit-4', 'Wizyta jest w kalendarzu rodziny, więc Tomasz też ją widzi.'],
  ],
  [
    ['letter-1', 'Anna robi zdjęcie pisma z urzędu skarbowego.', 'Dotknij „Zrób zdjęcie”.'],
    [
      'letter-2',
      'Asystent tłumaczy pismo prostym językiem i pokazuje termin odpowiedzi.',
      'Dotknij „Przygotuj odpowiedź”.',
    ],
    [
      'letter-3',
      'Odpowiedź jest gotowa. Anna ją czyta i dopiero wtedy wysyła.',
      'Dotknij „Potwierdź” i zatwierdź.',
    ],
  ],
  [
    [
      'lock',
      'Na ekran blokady przychodzi Alert RCB, a zaraz po nim mObywatel: najbliższy schron i to, czy bliscy są bezpieczni.',
      'Poczekaj na powiadomienia i dotknij „Otwórz aplikację”.',
      '.lk-btn:last-child',
    ],
    [
      'alert-red',
      'Aplikacja w trybie alarmu: najbliższy schron i status rodziny na jednym ekranie.',
      'Dotknij „Prowadź do schronienia”.',
    ],
    [
      'alert-watch',
      'Telefon trafia do kieszeni, a karta schronu przenosi się na zegarek. Dwa stuknięcia w nadgarstek to skręt w lewo, trzy w prawo.',
      'Poczekaj, aż Anna dojdzie, i dotknij „Otwórz w telefonie”.',
      '~Otwórz w telefonie',
    ],
    ['alert-guide', 'W schronie: co robić teraz, z odczytem na głos.'],
  ],
  [
    [
      'damage-1',
      'Anna robi zdjęcia szkód. Każde ma datę i miejsce.',
      'Dodaj zdjęcie i dotknij „Dalej”.',
      ['.ph.add', '~Dalej'],
    ],
    ['damage-2', 'Opis i konto do wypłaty są już wypełnione z rejestrów.', 'Dotknij „Sprawdź i wyślij”.'],
    ['damage-3', 'Zgłoszenie trafiło do urzędu miasta. Postęp widać na osi czasu.'],
  ],
  [
    [
      'member-tata',
      'Anna prosi o terminy wizyt w urzędach. Odpowiedz jako tata, a potem otwórz jego tryb prosty.',
      'Poproś o dostęp i odpowiedz na telefonie taty.',
      ['[data-request]', '[data-switch-dad]', '[data-grant]', '[data-simple]'],
    ],
    [
      'easy',
      'Tak widzi aplikację Stanisław: duże przyciski i jedna decyzja na ekranie.',
      'Dotknij „Moje recepty”.',
      '[data-prescriptions]',
    ],
    ['easy-rx', 'E-recepta z kodem, który wystarczy pokazać w aptece.'],
  ],
  [
    [
      'family',
      'Cała rodzina na jednej liście, przy każdej osobie jedna najważniejsza informacja.',
      'Dotknij „Kalendarz rodziny”.',
      '~Kalendarz rodziny',
    ],
    ['calendar', 'Wspólny kalendarz: przy każdym terminie widać, co dalej.'],
  ],
  [
    [
      'sign-1',
      'Wolontariuszka trzyma telefon. Anna przykłada swój, jak przy wymianie kontaktów.',
      'Dotknij „Zbliż telefony”.',
      '~Zbliż telefony',
    ],
    [
      'sign-2',
      'Przed podpisem Anna widzi, kto co zobaczy. Komitet dostaje tylko liczbę ważnych podpisów.',
      'Dotknij „Podpisz” i potwierdź twarzą.',
      '~Podpisz',
    ],
    [
      'sign-3',
      'Podpis zapala się na mapie, a licznik rośnie. Bez kartki i bez danych na podkładce.',
      'Dotknij „Moje podpisy”.',
      '~Moje podpisy',
    ],
    [
      'sign-list',
      'Wszystkie poparcia w jednym miejscu: projekty ustaw, petycje i kandydaci.',
      'Dotknij „Telefon taty”.',
      '.sg-twist',
    ],
    [
      'easy-sign',
      'Ten sam system chroni Stanisława: jego PESEL pojawił się na liście, której nie podpisywał.',
      'Dotknij „Nie, to nie ja”.',
      '~Nie, to nie ja',
    ],
  ],
  [
    [
      'access-log',
      'Każde sprawdzenie danych Anny jest zapisane: kto, kiedy i po co.',
      'Dotknij „To nie ja” przy wpisie, którego nie rozpoznajesz.',
      ['~Urządzenia', '.link'],
    ],
    [
      'devices',
      'Wszystkie urządzenia zalogowane na konto Anny. Zgubiony telefon wylogujesz jednym ruchem.',
      'Dotknij „Wyloguj” przy starym telefonie.',
    ],
  ],
];

export const beatOf = (i: number, r: string) => (BEATS[i] || []).findIndex(b => b[0] === r);
