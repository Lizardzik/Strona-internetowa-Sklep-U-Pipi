# Sklep U Pipi

Prosta i responsywna strona internetowa typu Single Page Application stworzona dla lokalnego sklepu spożywczo-przemysłowego. Projekt zrealizowany w bibliotece React.js i wdrożony na platformie Vercel. Priorytetem była pełna czytelność na telefonach, spójna identyfikacja wizualna oparta na ciepłych barwach oraz intuicyjny dostęp do najważniejszych informacji o sklepie.

## Funkcjonalności i sekcje

### Nawigacja 
Przyklejony na stałe pasek nawigacyjny z efektem rozmytego tła. Zapewnia płynne przewijanie do poszczególnych sekcji. Na urządzeniach mobilnych posiada wysuwane menu hamburgerowe z blokadą przewijania tła strony i zamykaniem po kliknięciu poza obszar menu.

### Ekran powitalny 
Minimalistyczny nagłówek z bezpośrednim wezwaniem do działania (CTA) prowadzącym do asortymentu i godzin otwarcia. Zoptymalizowany pod kątem szybkiego ładowania i spójnej hierarchii tekstu.

### O nas
Krótka prezentacja historii oraz rodzinnego charakteru sklepu, tworząca lokalny klimat wokół marki.

### Asortyment i Galeria
Automatyczny pokaz slajdów prezentujący wnętrze sklepu i ofertę. Zdjęcia skonwertowane do formatu WebP gwarantują lekkość i błyskawiczne wczytywanie na wolniejszych łączach komórkowych. Widok mobilny został oczyszczony ze zbędnych elementów nawigacyjnych, pozwalając na wygodne przeglądanie zdjęć.

### Godziny otwarcia
Karta sprawdzająca status sklepu na żywo. Skrypt weryfikuje aktualną godzinę klienta, wyświetla animowany wskaźnik otwarcia/zamknięcia i automatycznie wyróżnia ramką bieżący dzień tygodnia w układzie dostosowanym do wąskich ekranów.

### Okazje cenowe
Dynamiczna lista aktualnych promocji wczytywana z zewnętrznego pliku danych, co umożliwia błyskawiczną aktualizację asortymentu bez przebudowywania kodu.

### Opinie
Sekcja prezentująca oceny i komentarze klientów z wizytówki Google.

### Kontakt i Usługi
Praktyczne zestawienie informacji dla klienta:
* Pełny adres wraz z bezpośrednim przyciskiem wyznaczania trasy w Google Maps.
* Klikalny kontakt mailowy.
* Interaktywna mapa dojazdu.
* Lista dodatkowych usług.

### Weryfikacja wieku
Dyskretny komponent weryfikujący pełnoletność użytkownika przy wejściu na stronę.

### Stopka (Footer)
Estetyczne domknięcie strony z prawami autorskimi oraz podpisem i odnośnikiem do portfolio autora projektu.

## Technologie

* **React.js** – komponentowy interfejs użytkownika
* **CSS3** – responsywny layout (Flexbox, CSS Grid), animacje oraz media queries
* **Vercel** – hosting i automatyczny proces Continuous Deployment
