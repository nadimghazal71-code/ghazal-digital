'use strict';
const params=new URLSearchParams(location.search);
const studio='Ghazal Digital';
const languages={en:'English',ar:'Arabic',de:'Deutsch',fr:'Français',it:'Italiano'};
const prefsKey='freshfold-language-'+studio;
let lang=params.get('lang');
if(!Object.hasOwn(languages,lang))try{lang=localStorage.getItem(prefsKey)}catch{}
if(!Object.hasOwn(languages,lang))lang='en';
const locale=()=>({en:'en-GB',it:'it-CH',fr:'fr-CH',de:'de-CH',ar:'ar-LB-u-nu-latn'})[lang];
const city=()=>({en:'Beirut',ar:'بيروت',fr:'Beyrouth',de:'Beirut',it:'Beirut'})[lang];
const currency='USD';
const lexicon=new Map();
function phrases(block){
 for(const line of block.trim().split('\n')){
  const [en,de,fr,ar,it]=line.split('|');
  if(!en||!de||!fr||!ar||!it)throw Error(line);
  lexicon.set(en,{en,de,fr,ar,it});
 }
}
phrases(`
Live demo|Live-Demo|Démo interactive|عرض تفاعلي|Demo interattiva
Owner dashboard|Betriebsansicht|Gestion|لوحة الإدارة|Area gestione
Customer view|Kundensicht|Espace client|واجهة الزبون|Area clienti
How it works|So geht’s|Mode d’emploi|طريقة الاستخدام|Come funziona
Free prototype|Gratis-Prototyp|Prototype gratuit|نموذج مجاني|Prototipo gratuito
Free design|Gratis-Entwurf|Maquette gratuite|تصميم مجاني|Bozza gratuita
Workspace|Arbeitsbereich|Espace de travail|مساحة العمل|Area di lavoro
Operations|Betrieb|Opérations|التشغيل|Operatività
Finance|Finanzen|Finances|المالية|Finanze
Overview|Übersicht|Vue d’ensemble|نظرة عامة|Panoramica
Orders|Aufträge|Commandes|الطلبات|Ordini
Dispatch|Touren|Tournées|التوصيل|Giri di consegna
Customers|Kunden|Clients|الزبائن|Clienti
Machines|Maschinen|Machines|الآلات|Macchine
Services|Leistungen|Prestations|الخدمات|Servizi
Inventory|Lager|Stock|المخزون|Magazzino
Payments|Zahlungen|Paiements|المدفوعات|Pagamenti
Reports|Berichte|Rapports|التقارير|Report
Reset demo|Demo zurücksetzen|Réinitialiser|إعادة ضبط العرض|Ripristina demo
Owner|Inhaber|Propriétaire|صاحب المغسلة|Titolare
New order|Neuer Auftrag|Nouvelle commande|طلب جديد|Nuovo ordine
Add customer|Kunde erfassen|Ajouter un client|إضافة زبون|Aggiungi cliente
Log expense|Ausgabe erfassen|Saisir une dépense|تسجيل مصروف|Registra spesa
Add service|Leistung erfassen|Ajouter une prestation|إضافة خدمة|Aggiungi servizio
Collected today|Heute kassiert|Encaissé ce jour|المقبوضات اليوم|Incassi di oggi
Active orders|Offene Aufträge|En cours|الطلبات النشطة|Ordini attivi
Ready for delivery|Lieferbereit|Prêtes à livrer|جاهزة للتوصيل|Pronti per la consegna
Outstanding|Ausstehend|Solde à encaisser|المبالغ المستحقة|Da incassare
payments today|Zahlungen heute|paiements ce jour|دفعات اليوم|pagamenti oggi
in cleaning|in Reinigung|au nettoyage|قيد التنظيف|in lavorazione
out for delivery|unterwegs|en livraison|قيد التوصيل|in consegna
unpaid orders|offene Beträge|soldes impayés|طلبات غير مسدّدة|ordini da saldare
Recent orders|Letzte Aufträge|Dernières commandes|أحدث الطلبات|Ultimi ordini
View all|Alle anzeigen|Tout voir|عرض الكل|Mostra tutti
Today’s route|Heutige Tour|Tournée du jour|جولة اليوم|Giro di oggi
Needs attention|Handlungsbedarf|À vérifier|بحاجة إلى متابعة|Da verificare
Overdue since|Überfällig seit|En retard depuis|متأخر منذ|In ritardo dal
Everything is up to date.|Alles auf dem neuesten Stand.|Tout est à jour.|كل شيء محدّث.|È tutto aggiornato.
No stops scheduled today.|Heute sind keine Stopps geplant.|Aucun arrêt prévu aujourd’hui.|لا توجد محطات مقرّرة اليوم.|Nessuna tappa prevista per oggi.
View all {n} stops|Alle {n} Stopps ansehen|Voir les {n} arrêts|عرض كل المحطات ({n})|Vedi tutte le {n} tappe
Order|Auftrag|Commande|الطلب|Ordine
Customer|Kunde|Client|الزبون|Cliente
Service|Leistung|Prestation|الخدمة|Servizio
Status|Status|Statut|الحالة|Stato
Total|Total|Total|المجموع|Totale
Paid|Bezahlt|Payé|مدفوع|Pagato
Unpaid|Offen|Impayé|غير مدفوع|Da pagare
Partial|Teilzahlung|Partiel|دفع جزئي|Parziale
Voided|Storniert|Annulé|ملغى|Stornato
Overdue|Überfällig|En retard|متأخر|In ritardo
Scheduled|Geplant|Planifiée|مجدول|Prenotato
Picked up|Abgeholt|Collectée|تم الاستلام|Ritirato
Cleaning|Reinigung|En nettoyage|قيد التنظيف|In lavorazione
Ready|Bereit|Prête|جاهز|Pronto
Out for delivery|Unterwegs|En livraison|قيد التوصيل|In consegna
Delivered|Geliefert|Livrée|تم التسليم|Consegnato
Cancelled|Storniert|Annulée|ملغى|Annullato
Pickup|Abholung|Collecte|استلام|Ritiro
Delivery|Lieferung|Livraison|توصيل|Consegna
Pickups|Abholungen|Collectes|الاستلام|Ritiri
Deliveries|Lieferungen|Livraisons|التوصيل|Consegne
All drivers|Alle Fahrer|Tous les livreurs|كل السائقين|Tutti gli autisti
No scheduled stops.|Keine Stopps geplant.|Aucun arrêt prévu.|لا توجد محطات مقرّرة.|Nessuna tappa prevista.
Route date|Tourdatum|Date de tournée|تاريخ الجولة|Data del giro
Driver|Fahrer|Livreur|السائق|Autista
All orders|Alle Aufträge|Toutes les commandes|كل الطلبات|Tutti gli ordini
Active|Aktiv|En cours|نشط|Attivi
Order filter|Auftragsfilter|Filtrer les commandes|تصفية الطلبات|Filtra ordini
Search|Suchen|Rechercher|بحث|Cerca
Order, customer or service|Auftrag, Kunde oder Leistung|N°, client ou prestation|الطلب أو الزبون أو الخدمة|Ordine, cliente o servizio
Name, address or phone|Name, Adresse oder Telefon|Nom, adresse ou téléphone|الاسم أو العنوان أو الهاتف|Nome, indirizzo o telefono
No matching customers.|Keine Kunden gefunden.|Aucun client trouvé.|لم يتم العثور على زبائن.|Nessun cliente trovato.
No matching orders.|Keine Aufträge gefunden.|Aucune commande trouvée.|لم يتم العثور على طلبات.|Nessun ordine trovato.
Show more|Mehr anzeigen|Afficher plus|عرض المزيد|Mostra altri
remaining|weitere|restantes|متبقية|rimanenti
orders|Aufträge|commandes|طلبات|ordini
customers|Kunden|clients|زبائن|clienti
due|offen|à payer|مستحق|da saldare
Available|Verfügbar|Disponible|متاح|Disponibile
Hidden|Ausgeblendet|Masquée|مخفي|Nascosto
View waiting orders|Warteliste anzeigen|Voir la file d’attente|عرض الطلبات المنتظرة|Vedi ordini in attesa
Waiting for cleaning|Warten auf Reinigung|En attente de nettoyage|بانتظار التنظيف|In attesa di lavaggio
Washer|Waschmaschine|Lave-linge|غسالة|Lavatrice
Dry cleaner|Reinigungsmaschine|Machine à sec|آلة التنظيف الجاف|Macchina per lavaggio a secco
Press station|Bügelstation|Poste de repassage|محطة الكي|Postazione di stiro
Price list|Preisliste|Tarifs|لائحة الأسعار|Listino prezzi
Edit|Bearbeiten|Modifier|تعديل|Modifica
Per|Pro|Par|لكل|Per
per|pro|par|لكل|per
5 kg bag|5-kg-Sack|sac de 5 kg|كيس 5 كغ|sacco da 5 kg
suit|Anzug|costume|بدلة|abito
shirt|Hemd|chemise|قميص|camicia
duvet|Duvet|couette|لحاف|piumone
item|Stück|article|قطعة|capo
panel|Vorhangbahn|panneau|ستارة|telo
Wash & Fold|Waschen & Falten|Lavage et pliage|غسيل وطي|Lavaggio e piega
Dry Cleaning|Textilreinigung|Nettoyage à sec|تنظيف جاف|Lavaggio a secco
Shirt Press|Hemden bügeln|Repassage de chemises|كي القمصان|Stiratura camicie
Bedding|Bettwäsche|Literie|مفروشات|Biancheria da letto
Delicates|Feinwäsche|Linge délicat|ملابس حساسة|Capi delicati
Curtains|Vorhänge|Rideaux|ستائر|Tende
Detergent pods|Waschmittelkapseln|Capsules de lessive|كبسولات الغسيل|Capsule di detersivo
Cleaning solution|Reinigungsmittel|Produit de nettoyage|سائل التنظيف|Soluzione detergente
Garment covers|Kleiderhüllen|Housses à vêtements|أغطية الملابس|Custodie per abiti
pods|Kapseln|capsules|كبسولة|capsule
pod|Kapsel|capsule|كبسولة|capsula
doses|Dosen|doses|جرعة|dosi
dose|Dosis|dose|جرعة|dose
covers|Hüllen|housses|غطاء|custodie
cover|Hülle|housse|غطاء|custodia
left|übrig|en stock|متبقية|rimaste
Minimum|Mindestbestand|Minimum|الحد الأدنى|Minimo
Stock movements|Lagerbewegungen|Mouvements de stock|حركة المخزون|Movimenti di magazzino
Starting a cleaning job deducts the supplies assigned to each service.|Beim Reinigungsstart wird das benötigte Material vom Bestand abgezogen.|Le matériel nécessaire est déduit du stock au début du nettoyage.|تُخصم المواد اللازمة لكل خدمة من المخزون عند بدء التنظيف.|All’avvio del lavaggio il sistema scala dal magazzino i materiali previsti per ogni servizio.
Receive stock|Wareneingang|Ajouter au stock|إضافة للمخزون|Registra arrivo
Received|Eingang|Réception|تمت الإضافة|Ricevuto
On hand|Bestand|En stock|المتوفر|In magazzino
Units received|Eingegangene Einheiten|Quantité reçue|الكمية المستلمة|Unità ricevute
Total expense in USD|Gesamtkosten in USD|Coût total en USD|التكلفة الإجمالية بالدولار|Spesa totale in USD
Posted to expenses. Enter zero for prepaid stock.|Wird als Ausgabe verbucht. Für bereits bezahlte Ware null eingeben.|Comptabilisé en dépenses. Saisissez zéro si le stock est déjà payé.|تُسجّل التكلفة كمصروف. أدخل صفراً إذا سبق دفع المبلغ.|L’importo sarà registrato come spesa. Inserisci zero se la merce è già stata pagata.
Stock received|Bestand aktualisiert|Stock mis à jour|تم تحديث المخزون|Magazzino aggiornato
Expenses today|Ausgaben heute|Dépenses du jour|مصروفات اليوم|Spese di oggi
Balances to collect|Offene Beträge|Soldes à encaisser|المبالغ المطلوب تحصيلها|Saldi da incassare
All settled.|Alle Beträge bezahlt.|Tout est réglé.|تم تسديد كل المبالغ.|Tutti i saldi sono stati pagati.
paid of|bezahlt von|payés sur|مدفوع من أصل|pagati su
Latest payments|Letzte Zahlungen|Derniers paiements|أحدث الدفعات|Ultimi pagamenti
Expenses|Ausgaben|Dépenses|المصروفات|Spese
Expense|Ausgabe|Dépense|المصروف|Spesa
Save expense|Ausgabe speichern|Enregistrer la dépense|حفظ المصروف|Salva spesa
Expense recorded|Ausgabe erfasst|Dépense enregistrée|تم تسجيل المصروف|Spesa registrata
Payments received|Zahlungseingänge|Paiements reçus|المقبوضات|Pagamenti ricevuti
Reporting period|Zeitraum|Période|الفترة|Periodo del report
days|Tage|jours|أيام|giorni
Collections|Einnahmen|Encaissements|المقبوضات|Incassi
Recorded expenses|Erfasste Ausgaben|Dépenses enregistrées|المصروفات المسجّلة|Spese registrate
Net cash flow|Netto-Geldfluss|Flux net de trésorerie|صافي التدفق النقدي|Flusso di cassa netto
Payment methods|Zahlungsarten|Modes de paiement|طرق الدفع|Metodi di pagamento
Services ordered|Gebuchte Leistungen|Prestations commandées|الخدمات المطلوبة|Servizi richiesti
units|Einheiten|unités|وحدة|unità
Cleaning supplies|Reinigungsbedarf|Produits d’entretien|مواد التنظيف|Prodotti per la pulizia
Fuel|Treibstoff|Carburant|وقود|Carburante
Equipment service|Maschinenwartung|Entretien des machines|صيانة المعدات|Manutenzione macchine
No payments.|Keine Zahlungen.|Aucun paiement.|لا توجد دفعات.|Nessun pagamento.
Cash|Bar|Espèces|نقداً|Contanti
Card|Karte|Carte|بطاقة|Carta
Payment for|Zahlung für|Paiement pour|دفعة للطلب|Pagamento per
Balance|Restbetrag|Solde|الرصيد|Saldo
Amount in USD|Betrag in USD|Montant en USD|المبلغ بالدولار|Importo in USD
Payment method|Zahlungsart|Mode de paiement|طريقة الدفع|Metodo di pagamento
Simulated transaction. No money changes hands.|Simulierte Zahlung. Es wird kein Geld überwiesen.|Simulation uniquement. Aucun montant ne sera débité.|عملية تجريبية من دون تحويل أي مبلغ.|Pagamento simulato. Nessun addebito reale.
Payment recorded|Zahlung erfasst|Paiement enregistré|تم تسجيل الدفعة|Pagamento registrato
Payment|Zahlung|Paiement|دفعة|Pagamento
`);
phrases(`
Fresh laundry,|Saubere Wäsche,|Linge frais,|غسيل نظيف،|Bucato fresco,
more free time.|mehr Freizeit.|plus de temps libre.|ووقت أكثر إلك.|più tempo libero.
PICKUP & DELIVERY|ABHOLUNG & LIEFERUNG|COLLECTE ET LIVRAISON|استلام وتوصيل|RITIRO E CONSEGNA
Schedule pickup|Abholung buchen|Planifier une collecte|حجز موعد استلام|Prenota il ritiro
My orders|Meine Aufträge|Mes commandes|طلباتي|I miei ordini
Pickup services|Abholservice|Services de collecte|خدمات الاستلام|Servizi con ritiro
Lifetime payments|Bisher bezahlt|Total versé|إجمالي المدفوعات|Totale versato
Edit profile|Profil bearbeiten|Modifier le profil|تعديل الملف|Modifica profilo
New customer|Neuer Kunde|Nouveau client|زبون جديد|Nuovo cliente
Full name|Vor- und Nachname|Nom complet|الاسم الكامل|Nome e cognome
Phone|Telefon|Téléphone|الهاتف|Telefono
Address|Adresse|Adresse|العنوان|Indirizzo
Care preferences|Pflegewünsche|Préférences d’entretien|تفضيلات العناية|Preferenze di lavaggio
Use fictional details only.|Nur erfundene Daten eingeben.|Utilisez des données fictives.|استخدم بيانات وهمية فقط.|Usa solo dati di fantasia.
Save customer|Kunde speichern|Enregistrer le client|حفظ الزبون|Salva cliente
Enter the customer details.|Bitte die Kundendaten eingeben.|Veuillez saisir les coordonnées du client.|أدخل بيانات الزبون.|Inserisci i dati del cliente.
Customer saved|Kundendaten gespeichert|Client enregistré|تم حفظ بيانات الزبون|Cliente salvato
Edit service|Leistung bearbeiten|Modifier la prestation|تعديل الخدمة|Modifica servizio
New service|Neue Leistung|Nouvelle prestation|خدمة جديدة|Nuovo servizio
Service name|Bezeichnung|Nom de la prestation|اسم الخدمة|Nome del servizio
Pricing unit|Preiseinheit|Unité de facturation|وحدة التسعير|Unità di prezzo
Price in USD|Preis in USD|Prix en USD|السعر بالدولار|Prezzo in USD
Supply|Material|Fourniture|المادة|Materiale
Supply units per item|Materialeinheiten pro Stück|Quantité utilisée par article|الكمية المستهلكة لكل قطعة|Unità di materiale per capo
Customer visibility|Sichtbarkeit für Kunden|Visibilité pour les clients|ظهور الخدمة للزبائن|Visibilità per i clienti
Existing orders keep their original prices.|Bestehende Aufträge behalten ihre Preise.|Les commandes existantes conservent leurs tarifs.|تبقى أسعار الطلبات السابقة كما هي.|Gli ordini esistenti mantengono i prezzi originali.
Save service|Leistung speichern|Enregistrer|حفظ الخدمة|Salva servizio
Enter a service and unit.|Leistung und Einheit eingeben.|Indiquez la prestation et son unité.|أدخل الخدمة ووحدة التسعير.|Inserisci il servizio e l’unità di prezzo.
Keep one service available.|Eine Leistung muss verfügbar bleiben.|Gardez au moins une prestation disponible.|يجب إبقاء خدمة واحدة متاحة على الأقل.|Mantieni almeno un servizio disponibile.
Service saved|Leistung gespeichert|Prestation enregistrée|تم حفظ الخدمة|Servizio salvato
Sample booking|Testbuchung|Réservation fictive|حجز تجريبي|Prenotazione di prova
Pickup and delivery address|Abhol- und Lieferadresse|Adresse de collecte et de livraison|عنوان الاستلام والتوصيل|Indirizzo di ritiro e consegna
Laundry team|Wäschereiteam|Équipe de blanchisserie|فريق المغسلة|Personale della lavanderia
Pickup date|Abholdatum|Date de collecte|تاريخ الاستلام|Data di ritiro
Pickup time|Abholzeit|Heure de collecte|وقت الاستلام|Ora di ritiro
Delivery date|Lieferdatum|Date de livraison|تاريخ التوصيل|Data di consegna
Delivery time|Lieferzeit|Heure de livraison|وقت التوصيل|Ora di consegna
Care instructions|Pflegehinweise|Consignes d’entretien|تعليمات العناية|Istruzioni di lavaggio
Return delivery two days after pickup.|Rücklieferung zwei Tage nach Abholung.|Retour deux jours après la collecte.|التوصيل بعد يومين من الاستلام.|Consegna due giorni dopo il ritiro.
Demo only. Use fictional details.|Demo. Bitte erfundene Angaben verwenden.|Démo. Utilisez des données fictives.|عرض تجريبي. استخدم بيانات وهمية.|Demo. Usa solo dati di fantasia.
Edit schedule|Termine ändern|Modifier le planning|تعديل المواعيد|Modifica orari
Save schedule|Termine speichern|Enregistrer les dates|حفظ المواعيد|Salva orari
Schedule demo pickup|Testabholung buchen|Simuler la réservation|تأكيد الحجز التجريبي|Simula la prenotazione
Create order|Auftrag erstellen|Créer la commande|إنشاء الطلب|Crea ordine
No driver is available. Choose another time.|Kein Fahrer verfügbar. Wählen Sie eine andere Uhrzeit.|Aucun livreur disponible. Choisissez une autre heure.|لا يوجد سائق متاح. اختر وقتاً آخر.|Nessun autista disponibile. Scegli un altro orario.
Delivery must be after pickup.|Die Lieferung muss nach der Abholung erfolgen.|La livraison doit suivre la collecte.|يجب أن يكون التوصيل بعد الاستلام.|La consegna deve avvenire dopo il ritiro.
Enter an address.|Adresse eingeben.|Saisissez une adresse.|أدخل العنوان.|Inserisci un indirizzo.
The pickup slot is taken. Select a different time.|Abholtermin belegt. Wählen Sie eine andere Uhrzeit.|Ce créneau est pris. Choisissez une autre heure.|موعد الاستلام محجوز. اختر وقتاً آخر.|La fascia oraria è già occupata. Scegli un altro orario di ritiro.
Select a different delivery time.|Wählen Sie eine andere Lieferzeit.|Choisissez une autre heure de livraison.|اختر وقتاً آخر للتوصيل.|Scegli un altro orario di consegna.
Choose at least one service.|Mindestens eine Leistung auswählen.|Choisissez au moins une prestation.|اختر خدمة واحدة على الأقل.|Scegli almeno un servizio.
Schedule updated|Termine geändert|Planning mis à jour|تم تعديل المواعيد|Orari aggiornati
Schedule saved|Termine gespeichert|Planning enregistré|تم حفظ المواعيد|Orari salvati
Pickup scheduled|Abholung gebucht|Collecte planifiée|تم حجز موعد الاستلام|Ritiro prenotato
No slots|Keine Termine|Aucun créneau|لا مواعيد متاحة|Nessun orario disponibile
Driver / laundry|Fahrer / Wäscherei|Livreur / blanchisserie|السائق / المغسلة|Autista / lavanderia
Station|Station|Poste|المحطة|Postazione
Balance due|Restbetrag|Reste à payer|المبلغ المتبقي|Saldo da pagare
Confirm pickup|Abholung bestätigen|Confirmer la collecte|تأكيد الاستلام|Conferma ritiro
Start cleaning|Reinigung starten|Lancer le nettoyage|بدء التنظيف|Avvia lavorazione
Mark ready|Als bereit markieren|Marquer comme prête|تحديد كجاهز|Segna come pronto
Send for delivery|Zur Lieferung geben|Mettre en livraison|إرسال للتوصيل|Invia in consegna
Confirm delivery|Lieferung bestätigen|Confirmer la livraison|تأكيد التسليم|Conferma consegna
Record payment|Zahlung erfassen|Enregistrer le paiement|تسجيل دفعة|Registra pagamento
Edit items|Positionen ändern|Modifier les articles|تعديل القطع|Modifica capi
Receipt|Quittung|Reçu|الإيصال|Ricevuta
New pickup|Neue Abholung|Nouvelle collecte|استلام جديد|Nuovo ritiro
Open in owner dashboard|In Betriebsansicht öffnen|Ouvrir dans la gestion|فتح في لوحة الإدارة|Apri nell’area gestione
Cancel order|Auftrag stornieren|Annuler la commande|إلغاء الطلب|Annulla ordine
Order history|Auftragsverlauf|Historique des commandes|سجل الطلبات|Cronologia ordini
Low stock|Niedriger Bestand|Stock faible|المخزون منخفض|Scorte in esaurimento
Station busy|Station belegt|Poste occupé|المحطة مشغولة|Postazione occupata
View stations|Stationen anzeigen|Voir les postes|عرض المحطات|Vedi postazioni
Washing|Waschen|Lavage|غسيل|Lavaggio
Dry cleaning|Textilreinigung|Nettoyage à sec|تنظيف جاف|Lavaggio a secco
Pressing|Bügeln|Repassage|كي|Stiratura
These supplies will be deducted from stock.|Dieses Material wird vom Bestand abgezogen.|Ces fournitures seront déduites du stock.|ستُخصم هذه المواد من المخزون.|Questi materiali verranno scalati dal magazzino.
Start job|Starten|Démarrer|بدء العمل|Avvia lavoro
Update items|Positionen anpassen|Modifier les articles|تحديث القطع|Aggiorna capi
Save items|Positionen speichern|Enregistrer les articles|حفظ القطع|Salva capi
Keep at least one item and cover the amount already paid.|Mindestens eine Position behalten. Der Betrag darf nicht unter der Anzahlung liegen.|Conservez au moins un article et couvrez le montant déjà versé.|أبقِ قطعة واحدة على الأقل ومجموعاً لا يقل عن المبلغ المدفوع.|Mantieni almeno un capo e un totale pari o superiore all’importo già pagato.
Items updated|Positionen aktualisiert|Articles mis à jour|تم تحديث القطع|Capi aggiornati
Sample receipt|Musterquittung|Exemple de reçu|إيصال تجريبي|Ricevuta di prova
Print receipt|Quittung drucken|Imprimer le reçu|طباعة الإيصال|Stampa ricevuta
Cancel|Stornieren|Annuler|إلغاء|Annullare
This releases the driver and station. Recorded demo payments will be voided. Supplies already used remain deducted.|Fahrer und Station werden freigegeben. Testzahlungen werden storniert. Verbrauchtes Material bleibt abgezogen.|Le livreur et le poste seront libérés. Les paiements fictifs seront annulés. Les fournitures utilisées resteront déduites.|سيصبح السائق والمحطة متاحين. ستُلغى الدفعات التجريبية وتبقى المواد المستهلكة مخصومة.|L’autista e la postazione torneranno disponibili. I pagamenti simulati verranno stornati. I materiali già usati resteranno detratti dal magazzino.
Confirm cancellation|Stornierung bestätigen|Confirmer l’annulation|تأكيد الإلغاء|Conferma annullamento
Keep order|Auftrag behalten|Garder la commande|الاحتفاظ بالطلب|Mantieni ordine
voided|storniert|annulé|تم إلغاء|stornato
Order cancelled|Auftrag storniert|Commande annulée|تم إلغاء الطلب|Ordine annullato
Try a laundry pickup|Abholung ausprobieren|Tester une collecte|جرّب حجز استلام|Prova il servizio di ritiro
Start as Maya, a regular customer in Beirut. Schedule a pickup and open the order in the owner dashboard.|Schlüpfen Sie in die Rolle von Maya, einer Stammkundin in Beirut. Buchen Sie eine Abholung und öffnen Sie den Auftrag in der Betriebsansicht.|Incarnez Maya, une cliente fidèle à Beirut. Planifiez une collecte puis ouvrez la commande dans l’espace de gestion.|جرّب الخدمة بصفتك مايا، زبونة دائمة في Beirut. احجز موعد استلام وافتح الطلب في لوحة الإدارة.|Mettiti nei panni di Maya, una cliente abituale di Beirut. Prenota un ritiro e apri l’ordine nell’area gestione.
Confirm the pickup, start a cleaning job and record a payment. Switch back to the customer view to check the status.|Bestätigen Sie die Abholung, starten Sie die Reinigung und erfassen Sie eine Zahlung. Prüfen Sie danach den Status in der Kundensicht.|Confirmez la collecte, lancez le nettoyage et enregistrez un paiement. Revenez à l’espace client pour vérifier le statut.|أكّد الاستلام وابدأ التنظيف وسجّل دفعة. ارجع إلى واجهة الزبون لمتابعة حالة الطلب.|Conferma il ritiro, avvia il lavaggio e registra un pagamento. Torna nell’area clienti per controllare lo stato dell’ordine.
All records are fictional. Reset the demo to restore the sample day.|Alle Daten sind fiktiv. Setzen Sie die Demo zurück, um den Beispieltag wiederherzustellen.|Les données sont fictives. Réinitialisez la démo pour retrouver la journée type.|كل البيانات وهمية. أعد ضبط العرض لاستعادة بيانات اليوم التجريبي.|Tutti i dati sono di fantasia. Ripristina la demo per tornare alla giornata di esempio.
Open customer view|Kundensicht öffnen|Ouvrir l’espace client|فتح واجهة الزبون|Apri l’area clienti
Reset FreshFold?|FreshFold zurücksetzen?|Réinitialiser FreshFold ?|إعادة ضبط FreshFold؟|Ripristinare FreshFold?
This replaces all changes in this demo with fresh sample records.|Alle Änderungen werden durch die ursprünglichen Beispieldaten ersetzt.|Toutes les modifications seront remplacées par les données initiales.|ستُستبدل كل التغييرات ببيانات تجريبية جديدة.|Tutte le modifiche saranno sostituite dai dati di esempio iniziali.
Restore sample data|Beispieldaten laden|Restaurer les données|استعادة البيانات التجريبية|Ripristina dati di esempio
Keep changes|Änderungen behalten|Conserver les modifications|الاحتفاظ بالتغييرات|Mantieni modifiche
A system for your business|Ein System für Ihren Betrieb|Un système pour votre entreprise|نظام خاص بشغلك|Un sistema per la tua attività
We show you a first prototype for free, then we talk about payment. You know the exact price before you commit to anything.|Wir zeigen Ihnen kostenlos einen ersten Prototyp. Danach sprechen wir über die Bezahlung. Sie kennen den genauen Preis, bevor Sie sich verpflichten.|Nous vous présentons gratuitement un premier prototype, puis nous parlons du paiement. Vous connaissez le prix exact avant de vous engager.|منفرجيك أول نموذج مجاناً، وبعدين منحكي بالدفع. بتعرف السعر بالضبط قبل ما تلتزم بأي شي.|Ti mostriamo gratuitamente un primo prototipo, poi parliamo del pagamento. Conosci il prezzo esatto prima di prendere qualsiasi impegno.
Tell us how you manage your business and what takes up most of your day.|Wie organisieren Sie Ihren Betrieb? Was kostet Sie am meisten Zeit?|Comment gérez-vous votre activité ? Qu’est-ce qui vous prend le plus de temps ?|خبرنا كيف بتدير شغلك وشو أكتر شي بياخد من وقتك.|Raccontaci come gestisci la tua attività e cosa ti porta via più tempo.
Continue to WhatsApp|Weiter zu WhatsApp|Continuer sur WhatsApp|متابعة عبر واتساب|Continua su WhatsApp
Request a free prototype|Kostenlosen Prototyp anfragen|Demander un prototype gratuit|اطلب نموذجاً مجانياً|Richiedi un prototipo gratuito
Request a free design|Gratis-Entwurf anfragen|Demander une maquette gratuite|اطلب تصميماً مجانياً|Richiedi una bozza gratuita
We show you a free first design for your homepage. Then you decide whether to continue.|Wir zeigen Ihnen kostenlos einen ersten Entwurf Ihrer Startseite. Danach entscheiden Sie, ob Sie weitermachen möchten.|Nous vous proposons une première maquette gratuite de votre page d’accueil. Vous décidez ensuite de la suite.|منفرجيك أول تصميم للصفحة الرئيسية مجاناً، وبعدين بتقرّر إذا بدّك تكمّل.|Ti mostriamo gratuitamente una prima bozza della tua pagina iniziale. Poi decidi se proseguire.
FreshFold is a fictional Beirut laundry. Demo changes stay in this browser.|FreshFold ist eine fiktive Wäscherei in Beirut. Änderungen bleiben in diesem Browser.|FreshFold est une blanchisserie fictive à Beirut. Les modifications restent dans ce navigateur.|FreshFold مغسلة افتراضية في Beirut. تُحفظ التغييرات في هذا المتصفّح فقط.|FreshFold è una lavanderia immaginaria di Beirut. Le modifiche alla demo restano in questo browser.
Fragrance-free detergent|Waschmittel ohne Duftstoffe|Lessive sans parfum|مسحوق غسيل بلا عطر|Detersivo senza profumo
Ring the bell twice|Zweimal klingeln|Sonner deux fois|دقّ الجرس مرتين|Suonare due volte
Hang shirts separately|Hemden einzeln aufhängen|Suspendre les chemises séparément|تعليق القمصان بشكل منفصل|Appendere le camicie separatamente
Storage unavailable. Changes last for this session.|Speichern nicht möglich. Änderungen gelten nur für diese Sitzung.|Stockage indisponible. Modifications limitées à cette session.|التخزين غير متاح. التغييرات مؤقتة لهذه الجلسة.|Salvataggio non disponibile. Le modifiche resteranno solo per questa sessione.
Purple FreshFold van in Beirut|Violetter FreshFold-Lieferwagen in Beirut|Camionnette violette FreshFold à Beirut|سيارة توصيل FreshFold البنفسجية في Beirut|Furgone viola di FreshFold a Beirut
menu|Menü|Menu|القائمة|Menu
close|Schliessen|Fermer|إغلاق|Chiudi
help|Hilfe|Aide|مساعدة|Aiuto
Alerts|Hinweise|Alertes|التنبيهات|Avvisi
Language|Sprache|Langue|اللغة|Lingua
Required|Benötigt|Quantité requise|الكمية المطلوبة|Quantità necessaria
All suitable stations are busy. Finish a current job to free a station.|Alle passenden Stationen sind belegt. Schliessen Sie zuerst einen laufenden Auftrag ab.|Tous les postes adaptés sont occupés. Terminez une tâche pour libérer un poste.|كل المحطات المناسبة مشغولة. أنهِ مهمة حالية لإتاحة محطة.|Tutte le postazioni adatte sono occupate. Completa un lavoro in corso per liberarne una.
`);
phrases(`Beirut|Beirut|Beirut|Beirut|Beirut`);
const translateKey=k=>(lexicon.get(k)?.[lang]??k).replaceAll('Beirut',city()).replaceAll('USD',currency);
phrases(`Contact|Kontakt|Contact|تواصل معنا|Contatti
1 payments today|1 Zahlung heute|1 paiement ce jour|دفعة واحدة اليوم|1 pagamento oggi
1 unpaid orders|1 offener Betrag|1 solde impayé|طلب غير مسدّد|1 ordine da saldare
1 orders|1 Auftrag|1 commande|طلب واحد|1 ordine
1 units|1 Einheit|1 unité|وحدة واحدة|1 unità
7 days|7 Tage|7 jours|7 أيام|7 giorni
14 days|14 Tage|14 jours|14 يوماً|14 giorni
30 days|30 Tage|30 jours|30 يوماً|30 giorni
Hamra|Hamra|Hamra|الحمرا|Hamra
Achrafieh|Achrafieh|Achrafieh|الأشرفية|Achrafieh
Mar Mikhael|Mar Mikhael|Mar Mikhael|مار مخايل|Mar Mikhael
Verdun|Verdun|Verdun|فردان|Verdun
Badaro|Badaro|Badaro|بدارو|Badaro
Gemmayze|Gemmayze|Gemmayze|الجميزة|Gemmayze
Ras Beirut|Ras Beirut|Ras Beirut|رأس بيروت|Ras Beirut
Saifi|Saifi|Saifi|الصيفي|Saifi`);
const segments=['Washer','Press station','Dry cleaner','Minimum','payments today','in cleaning','out for delivery','unpaid orders','remaining','customers','orders','due','paid of','units','days','left','pods','pod','doses','dose','covers','cover','Order','Cancel','Payment for','Cleaning','Overdue since','voided','Per','per','suit','5 kg bag','shirt','duvet','panel','item','Wash & Fold','Dry Cleaning','Shirt Press','Bedding','Delicates','Curtains'];
const fragment=new RegExp('(?<![a-zA-Z])('+segments.sort((a,b)=>b.length-a.length).join('|')+')(?![a-zA-Z])','g');
function tr(value){
 if(!value)return value;
 const txt=value.trim();
 if(!txt)return value;
 if(lang==='ar'){
  const quantity=txt.match(/^(\d+) (pods|doses|covers|orders|units|customers|payments today|unpaid orders)(.*)$/);
  if(quantity){
   const [,n,unit,tail]=quantity;
   const plural={pods:'كبسولات',doses:'جرعات',covers:'أغطية',orders:'طلبات',units:'وحدات',customers:'زبائن','payments today':'دفعات اليوم','unpaid orders':'طلبات غير مسدّدة'};
   const single={pods:'كبسولة',doses:'جرعة',covers:'غطاء',orders:'طلباً',units:'وحدة',customers:'زبوناً','payments today':'دفعة اليوم','unpaid orders':'طلباً غير مسدّد'};
   if(+n>=3)return n+' '+(+n<=10?plural:single)[unit]+tr(tail);
  }
 }
 const all=txt.match(/^View all (\d+) stops$/);
 if(all)return translateKey('View all {n} stops').replace('{n}',all[1]);
 if(lexicon.has(txt))return value.replace(txt,()=>translateKey(txt));
 if(txt.includes(' · '))return value.split(' · ').map(tr).join(' · ');
 if(!/[a-z]/i.test(txt))return value;
 return value.replace(fragment,key=>translateKey(key));
}
function localize(root){
 const tree=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 let node;
 while(node=tree.nextNode()){
  if(node.parentElement.closest('[translate=no],svg'))continue;
  const translated=tr(node.data);
  if(node.data!==translated)node.data=translated;
 }
 for(const el of root.querySelectorAll('[aria-label],[title],[placeholder],[alt]')){
  for(const attr of ['aria-label','title','placeholder','alt'])if(el.hasAttribute(attr))el.setAttribute(attr,tr(el.getAttribute(attr)));
 }
}
function setLanguage(code){
 if(!Object.hasOwn(languages,code))return;
 lang=code;
 const url=new URL(location.href);url.searchParams.set('lang',lang);
 history.replaceState(null,'',url);
 try{localStorage.setItem(prefsKey,code)}catch{}
 render()
}
function langSelector(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 document.title='FreshFold · '+translateKey('Live demo')+' | '+studio;
 return '<select id="language" aria-label="Language" translate="no" dir="ltr">'+Object.entries(languages).map(([k,v])=>'<option value="'+k+'" lang="'+(k==='ar'?'en':k)+'" '+(lang===k?'selected':'')+'>'+v+'</option>').join('')+'</select>'
}
function whatsapp(){
 const msg={it:'Ciao Ghazal Digital! Ho provato FreshFold e vorrei un prototipo gratuito per la mia attività.',en:'Hi Ghazal Digital! I tried FreshFold and would like a free prototype for my business.',ar:'مرحبا غزال ديجيتال! جرّبت FreshFold وبدي شوف نموذج مجاني لشغلي.',de:'Hallo Ghazal Digital! Ich habe FreshFold ausprobiert und möchte einen kostenlosen Prototyp für meinen Betrieb.',fr:'Bonjour Ghazal Digital ! J’ai testé FreshFold et je souhaite un prototype gratuit pour mon entreprise.'};
 return 'https://wa.me/9613998193?text='+encodeURIComponent(msg[lang])
}
function editable(v){return lexicon.has(v)?translateKey(v):v}
function canonical(v){return ['Fragrance-free detergent','Ring the bell twice','Hang shirts separately','5 kg bag','suit','shirt','duvet','item','panel','Wash & Fold','Dry Cleaning','Shirt Press','Bedding','Delicates','Curtains'].find(k=>translateKey(k)===v)||v}
