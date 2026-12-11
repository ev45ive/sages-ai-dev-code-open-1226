# 2. Kryteria akceptacji

Każde kryterium: tak/nie. Typ: poprawny, błędny, brzegowy.

| ID | Kryterium | Typ | Źródło |
|----|-----------|-----|--------|
| FR-01.AC-1 | Zalogowany klika serce na karcie w katalogu: serce wypełnione, produkt zapisany na koncie; po odświeżeniu strony nadal wypełnione. | poprawny | FR-01, D2, D3, D4 |
| FR-01.AC-2 | Zapis na koncie się nie udaje: serce wraca do stanu pustego, widoczny komunikat po polsku (treść: P6). | błędny | FR-01 |
| FR-01.AC-3 | Dwa szybkie kliknięcia serca: po zakończeniu jeden wpis produktu na koncie, bez duplikatu. | brzegowy | FR-01 |
| FR-02.AC-1 | Gość klika serce na karcie w katalogu: serce wypełnione; po przeładowaniu strony nadal wypełnione. | poprawny | FR-02, D8 |
| FR-02.AC-2 | Przeglądarka nie pozwala zapisać danych: serce bez zmiany, komunikat (P5). | błędny | FR-02 |
| FR-02.AC-3 | Gość czyści dane przeglądarki: ulubione gościa znikają. | brzegowy | FR-02, D8 |
| FR-03.AC-1 | Po dodaniu produktu ikona serca jest wypełniona (widoczne wizualnie). | poprawny | FR-03, D9 |
| FR-03.AC-2 | Produkt nieulubiony: ikona serca jest pusta. | błędny | FR-03, D9 |
| FR-03.AC-3 | Produkt ze stanem 0 dodany do ulubionych: serce wypełnione, badge „Niedostępny” zostaje. | brzegowy | FR-03, A3 |
| FR-04.AC-1 | Ponowne kliknięcie serca na ulubionym produkcie: produkt usunięty, ikona pusta. | poprawny | FR-04, A2 |
| FR-04.AC-2 | Usunięcie produktu, którego nie ma już w ulubionych (np. usunięty w innej karcie): brak błędu, ikona pusta. | błędny | FR-04 |
| FR-04.AC-3 | Usunięcie ostatniego ulubionego produktu: lista ulubionych jest pusta. | brzegowy | FR-04 |
| FR-05.AC-1 | Gość z dwoma ulubionymi loguje się: konto zawiera oba produkty; lokalny zapis gościa wyczyszczony. | poprawny | FR-05, D8 |
| FR-05.AC-2 | Logowanie się nie udaje: lokalne ulubione gościa zostają. | błędny | FR-05 |
| FR-05.AC-3 | Ten sam produkt jest lokalnie i na koncie: po scaleniu jeden wpis. | brzegowy | FR-05 |
| FR-06.AC-1 | Dodanie produktu do ulubionych nie zmienia koszyka. | poprawny | FR-06, A1 |
| FR-06.AC-2 | Dodanie produktu do koszyka nie dodaje go do ulubionych. | błędny | FR-06, A1 |
| FR-06.AC-3 | Produkt jest jednocześnie w koszyku i w ulubionych. | brzegowy | FR-06, A1 |
| FR-07.AC-1 | Produkt ze stanem 0: klik serca dodaje do ulubionych; przycisk koszyka nadal niedostępny. | poprawny | FR-07, A3 |
| FR-07.AC-2 | Produkt ze stanem 0 nie trafia do koszyka. | błędny | FR-07 |
| FR-07.AC-3 | Stan produktu wraca z 0 na wartość dodatnią: ulubiony widoczny jako dostępny. | brzegowy | FR-07 |
