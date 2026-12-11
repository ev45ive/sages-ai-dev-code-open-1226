# 2. Kryteria akceptacji

Każde kryterium: tak/nie. „Lista” to strona „Ulubione” na koncie, adres `/account/favorites`.

| ID | Kryterium | Typ | Źródło |
|----|-----------|-----|--------|
| FR-08.AC-1 | Zalogowany otwiera listę: widzi wszystkie swoje ulubione produkty i żadnych innych. Każdy ma zdjęcie, nazwę i cenę, a kliknięcie nazwy otwiera stronę produktu. | poprawny | FR-08 |
| FR-08.AC-2 | Produkt ulubiony tylko na koncie A nie pojawia się na liście konta B. | błędny | FR-08 |
| FR-08.AC-3 | Ulubiony produkt ze stanem 0 jest na liście z oznaczeniem „Niedostępny” i bez przycisku „Dodaj do koszyka”. | brzegowy | FR-08, FR-07 |
| FR-08.AC-4 | Produkt dodany do ulubionych jako ostatni jest na liście pierwszy. | brzegowy | FR-08 |
| FR-09.AC-1 | Menu konta na stronach Profil, Historia zamówień i Program lojalnościowy zawiera pozycję „Ulubione”, która prowadzi do listy. | poprawny | FR-09 |
| FR-10.AC-1 | Kliknięcie serca na liście: produkt znika od razu, bez przeładowania strony. Po przeładowaniu nadal go nie ma, a w katalogu jego serce jest puste. | poprawny | FR-10 |
| FR-10.AC-2 | Zapis usunięcia się nie udaje: produkt jest nadal (lub ponownie) widoczny na liście z wypełnionym sercem, a po przeładowaniu strony dalej na niej jest. Treść komunikatu: poza zakresem (P6). | błędny | FR-10 |
| FR-10.AC-3 | Usunięcie z listy ostatniego produktu: od razu, bez przeładowania, widać pustą listę zgodną z FR-11.AC-1. | brzegowy | FR-10, FR-11 |
| FR-11.AC-1 | Zalogowany bez ulubionych otwiera listę: widzi tekst „Nie masz jeszcze ulubionych produktów.” i link „Przejdź do sklepu →” prowadzący do katalogu, bez kart produktów. | poprawny | FR-11 |
| FR-12.AC-1 | Gość otwiera adres listy: trafia na stronę logowania, a po poprawnym zalogowaniu na listę. | poprawny | FR-12 |
| FR-12.AC-2 | Gość ma w przeglądarce ulubiony produkt, a konto nie ma żadnych ulubionych. Gość otwiera adres listy i loguje się: lista pokazuje ten produkt bez ręcznego odświeżania. | brzegowy | FR-12, FR-05 |
| FR-13.AC-1 | Kliknięcie „Dodaj do koszyka” przy produkcie na liście, którego nie ma w koszyku: w koszyku jest 1 sztuka, a produkt zostaje na liście. | poprawny | FR-13, FR-06 |
