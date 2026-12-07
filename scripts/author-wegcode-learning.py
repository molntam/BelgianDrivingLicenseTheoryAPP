"""Build original bilingual study notes for selected current-code visuals.

Raw Dutch statutory descriptions stay in the catalogue. These notes teach the
driver's response and link a visual back to an existing course lesson.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NOTES = []


def note(article, code, title, title_nl, explanation, explanation_nl, remember,
         remember_nl, lessons, keywords=()):
    NOTES.append(dict(article=str(article), code=code, title=title,
                      titleNl=title_nl, explanation=explanation,
                      explanationNl=explanation_nl, remember=remember,
                      rememberNl=remember_nl, lessonIds=lessons,
                      keywords=list(keywords)))


# Warning signs: slow before the hazard and understand what the symbol predicts.
for code, direction, direction_nl in [('A1a', 'left', 'links'), ('A1b', 'right', 'rechts')]:
    note(66, code, f'Dangerous bend to the {direction}', f'Gevaarlijke bocht naar {direction_nl}',
         f'Reduce speed before the {direction} bend. Stay in your lane and choose a speed that lets you stop within the distance you can see.',
         f'Verminder je snelheid vóór de bocht naar {direction_nl}. Blijf op je rijstrook en kies een snelheid waarmee je binnen de zichtbare afstand kunt stoppen.',
         'Slow before the bend; look through it.', 'Vertraag vóór de bocht en kijk vooruit.', [12, 13])
for code, direction, direction_nl in [('A1c', 'left', 'links'), ('A1d', 'right', 'rechts')]:
    note(66, code, f'Several bends, first to the {direction}', f'Opeenvolgende bochten, eerst naar {direction_nl}',
         f'Expect two or more bends, with the first to the {direction}. Keep a controlled speed through the whole sequence rather than accelerating after the first bend.',
         f'Verwacht twee of meer bochten, met de eerste naar {direction_nl}. Houd de hele reeks een beheerste snelheid aan; versnel niet meteen na de eerste bocht.',
         'The first bend is only the beginning.', 'Na de eerste bocht volgen er nog.', [12, 13])
for code, title, title_nl in [('A7a', 'Road narrows', 'Rijbaanversmalling'), ('A7b', 'Road narrows on one side', 'Rijbaan versmalt aan één kant'), ('A7c', 'Road narrows on one side', 'Rijbaan versmalt aan één kant')]:
    note(66, code, title, title_nl,
         'Expect less room ahead and check for oncoming traffic. This warning alone gives neither direction priority; priority signs, obstacles and the actual traffic situation determine who must wait.',
         'Verwacht minder ruimte en kijk naar het tegenverkeer. Dit gevaarsbord geeft op zichzelf geen voorrang; voorrangsborden, hindernissen en de verkeerssituatie bepalen wie moet wachten.',
         'A warning of narrowing does not award priority.', 'Een versmallingsbord geeft geen voorrang.', [14, 19])
note(66, 'A3', 'Dangerous descent', 'Gevaarlijke daling',
     'Prepare for a steep descent. Select a suitable gear in time and keep your speed controlled; leave extra stopping space rather than relying on repeated hard braking.',
     'Bereid je voor op een sterke afdaling. Kies tijdig een passende versnelling en houd je snelheid onder controle. Laat extra stopruimte in plaats van telkens hard te remmen.',
     'Choose your gear before the descent.', 'Kies je versnelling vóór de afdaling.', [12, 13, 31])
note(66, 'A14', 'Raised traffic-calming feature ahead', 'Verhoogde inrichting vóór je',
     'Slow before the raised feature. On raised features covered by article 22ter, such as those announced by A14 and F87, the maximum is 30 km/h. You may not overtake a car or the other vehicles specified in article 17.2 on the left, or stop or park on the feature.',
     'Vertraag vóór de verhoogde inrichting. Op inrichtingen waarop artikel 22ter van toepassing is, bijvoorbeeld aangekondigd met A14 en F87, geldt maximaal 30 km/u. Je mag een auto of de andere voertuigen genoemd in artikel 17.2 niet links inhalen en niet op de inrichting stilstaan of parkeren.',
     'Check the raised-feature rules, not only the general road limit.', 'Controleer de regels voor de inrichting, niet alleen de gewone limiet.', [6, 12, 16])
note(66, 'A15', 'Slippery carriageway', 'Glibberige rijbaan',
     'Reduce speed smoothly and increase the gap ahead. Avoid sudden steering, acceleration or braking; an extra plate may identify ice or snow as the cause.',
     'Verlaag je snelheid geleidelijk en vergroot je volgafstand. Vermijd plots sturen, optrekken of remmen. Een onderbord kan aangeven dat ijzel of sneeuw de oorzaak is.',
     'Less grip means more space and gentler inputs.', 'Minder grip vraagt meer afstand en zachte bewegingen.', [12, 13, 31])
note(66, 'A17', 'Loose chippings', 'Kiezelprojectie',
     'Slow down and leave more space from other vehicles. Loose stones can reduce grip and be thrown towards windscreens or vulnerable road users.',
     'Vertraag en laat meer ruimte tussen voertuigen. Losse stenen kunnen de grip verminderen en tegen ruiten of kwetsbare weggebruikers worden geslingerd.',
     'Slow down before the loose surface.', 'Vertraag vóór het losse wegdek.', [12, 13, 31])
note(66, 'A21', 'Pedestrian crossing ahead', 'Oversteekplaats voor voetgangers aangekondigd',
     'Look ahead for a pedestrian crossing and approach at a moderate speed. At an unregulated crossing, give way to pedestrians already crossing or about to enter it.',
     'Kijk vooruit naar de oversteekplaats en nader met matige snelheid. Aan een niet-geregelde oversteekplaats verleen je voorrang aan voetgangers die oversteken of op het punt staan over te steken.',
     'Look for people before you reach the stripes.', 'Zoek voetgangers vóór je de strepen bereikt.', [7, 12])
note(66, 'A23', 'Children nearby', 'Plaats waar veel kinderen komen',
     'Expect children to behave unpredictably and reduce speed so you can respond. This warning sign alone does not create a 30 km/h zone; read the speed and zone signs too.',
     'Verwacht onvoorspelbaar gedrag van kinderen en pas je snelheid aan. Dit gevaarsbord alleen vormt geen zone 30; lees ook de snelheids- en zoneborden.',
     'Children warning and zone 30 are different messages.', 'Een waarschuwing voor kinderen is geen zone 30.', [6, 7, 12])
note(66, 'A25', 'Cyclists may cross or join the carriageway', 'Fietsers kunnen oversteken of de rijbaan oprijden',
     'Watch for cyclists and two-wheeled mopeds crossing or leaving a cycle path. The warning does not by itself give an approaching cyclist priority at a separate cycle crossing.',
     'Let op fietsers en tweewielige bromfietsers die oversteken of een fietspad verlaten. Het gevaarsbord geeft een naderende fietser op een afzonderlijke fietsoversteekplaats niet vanzelf voorrang.',
     'Check the crossing and priority rules; still avoid danger.', 'Controleer de oversteek- en voorrangsregels en vermijd gevaar.', [3, 7, 21])
note(66, 'A27', 'Wild animals', 'Overstekend groot wild',
     'Scan the verges and reduce speed where necessary. If one animal crosses, more may follow; keep enough control to brake without a sudden swerve into other traffic.',
     'Kijk ook naar de bermen en verminder zo nodig je snelheid. Als één dier oversteekt, kunnen er meer volgen. Houd voldoende controle om te remmen zonder plots naar ander verkeer uit te wijken.',
     'One animal can be followed by others.', 'Na één dier kunnen er meer komen.', [12, 13])
note(66, 'A31', 'Roadworks', 'Werken',
     'Expect workers, narrower lanes and changed surfaces or routes. Obey the temporary signs and orange lane markings, and allow room for people working close to traffic.',
     'Verwacht arbeiders, smallere rijstroken en een gewijzigd wegdek of traject. Volg de tijdelijke borden en oranje rijstrookmarkeringen en geef mensen langs het verkeer voldoende ruimte.',
     'Read the temporary layout before choosing your lane.', 'Lees de tijdelijke inrichting vóór je een rijstrook kiest.', [2, 12])
note(66, 'A33', 'Traffic lights ahead', 'Verkeerslichten aangekondigd',
     'Prepare for lights and a possible queue beyond them. The warning sign does not tell you which colour will be showing when you arrive; look at the actual signal and the vehicles ahead.',
     'Bereid je voor op verkeerslichten en een mogelijke file. Het bord voorspelt niet welke kleur je bij aankomst krijgt; kijk naar het echte licht en de voertuigen vóór je.',
     'Look for the signal and the end of the queue.', 'Zoek het verkeerslicht én het einde van de file.', [18, 13])
note(66, 'A37', 'Crosswind', 'Zijwind',
     'Expect gusts that can move your vehicle sideways, especially on exposed stretches and when passing large vehicles. Reduce speed if needed and give cyclists extra room.',
     'Verwacht windstoten die je voertuig opzij kunnen duwen, vooral op open stukken en naast grote voertuigen. Vertraag zo nodig en geef fietsers extra ruimte.',
     'Keep room to correct a gust safely.', 'Laat ruimte om een windstoot veilig op te vangen.', [12, 15])
note(66, 'A39', 'Two-way traffic begins ahead', 'Tweerichtingsverkeer vóór je',
     'After a stretch of one-way traffic, expect oncoming vehicles. Return to the appropriate right-hand position and do not treat the whole carriageway as available for your direction.',
     'Na een stuk eenrichtingsverkeer komt er opnieuw tegenverkeer. Neem een passende plaats rechts in en beschouw niet langer de hele rijbaan als ruimte voor jouw richting.',
     'A road layout can change before the next junction.', 'De verkeersrichting kan vóór het volgende kruispunt veranderen.', [1, 14, 21])
for code, title, title_nl in [('A41', 'Level crossing with barriers', 'Overweg met slagbomen'), ('A43', 'Level crossing without barriers', 'Overweg zonder slagbomen')]:
    note(66, code, title, title_nl,
         'Approach carefully and check the railway signals. Never enter while red lights flash, a warning sounds, or barriers are closed or moving; only enter if you can clear the crossing fully.',
         'Nader voorzichtig en controleer de spoorwegsignalen. Rijd nooit op de overweg bij rode knipperlichten, een geluidssignaal of gesloten of bewegende slagbomen. Rijd alleen op als je de overweg volledig kunt verlaten.',
         'A clear exit is as necessary as permission to enter.', 'Toestemming om op te rijden én een vrije uitgang zijn nodig.', [22, 18])
note(66, 'A49', 'Tram tracks cross the road', 'Sporen kruisen de rijbaan',
     'Look for rail vehicles crossing your route. Road users must give way to rail vehicles unless the relevant signals or an authorised person regulate the movement differently.',
     'Kijk naar spoorvoertuigen die je route kruisen. Weggebruikers verlenen voorrang aan spoorvoertuigen, tenzij de toepasselijke signalen of een bevoegd persoon het verkeer anders regelen.',
     'Check tram movement and the signals controlling it.', 'Controleer de trambeweging én de geldende signalen.', [22, 17, 18])
note(66, 'A50', 'Queue ahead', 'File aangekondigd',
     'Prepare for slow or stopped traffic, leave enough braking distance and avoid abrupt lane changes. When a queue forms with at least two lanes in your direction, create the rescue corridor.',
     'Bereid je voor op langzaam of stilstaand verkeer, houd voldoende remafstand en vermijd plots wisselen van rijstrook. Vorm een reddingsstrook zodra een file ontstaat op een weg met minstens twee rijstroken in jouw richting.',
     'Look for the tail of the queue; make room for emergency services.', 'Zoek het file-einde en maak ruimte voor hulpdiensten.', [4, 13, 17])
note(66, 'A51', 'Other danger', 'Ander gevaar',
     'Read the supplementary plate to find out what the danger is. Adapt speed and position to that hazard; the triangle warns you but does not give a route, priority or permission.',
     'Lees het onderbord om te weten welk gevaar bedoeld wordt. Pas je snelheid en plaats daaraan aan; de driehoek waarschuwt maar geeft geen route, voorrang of toelating.',
     'The plate completes this warning.', 'Het onderbord vult de waarschuwing aan.', [1, 12])


# Priority signs: permission to proceed still depends on safe movement.
note(67, 'B1', 'Give way', 'Voorrang verlenen',
     'Give way to traffic on the road you are joining or crossing. Stop if necessary; unlike STOP, this sign does not demand a stop when you can safely give way without one.',
     'Verleen voorrang aan het verkeer op de weg die je oprijdt of kruist. Stop zo nodig. Anders dan STOP verplicht dit bord geen stop wanneer je zonder te stoppen veilig voorrang kunt verlenen.',
     'B1: give way. B5: stop, then give way.', 'B1: voorrang verlenen. B5: stoppen en voorrang verlenen.', [19, 21])
note(67, 'B5', 'Stop and give way', 'Stoppen en voorrang verlenen',
     'Come to a complete stop at the stop line or, without a line, before entering the junction. Then give way and check that your route is clear; stopping alone does not grant priority.',
     'Kom volledig tot stilstand aan de stopstreep of, zonder streep, vóór het oprijden van het kruispunt. Verleen daarna voorrang en controleer of je route vrij is; stoppen geeft je geen voorrang.',
     'A rolling stop is not a stop.', 'Een rollende stop is geen stop.', [19, 21])
note(67, 'B9', 'Priority road', 'Voorrangsweg',
     'You are on a priority road. Still respect traffic lights, authorised persons and the rules for turning or manoeuvring; priority is not permission to enter a blocked junction.',
     'Je rijdt op een voorrangsweg. Volg nog steeds verkeerslichten, bevoegde personen en de regels voor afslaan of manoeuvreren. Voorrang is geen toelating om een geblokkeerd kruispunt op te rijden.',
     'Priority helps decide who waits; it does not remove other duties.', 'Voorrang bepaalt wie wacht, maar heft andere plichten niet op.', [19, 17, 18, 21])
note(67, 'B11', 'End of priority road', 'Einde van de voorrangsweg',
     'The priority-road status ends. Read the signs at the next junction; this end sign itself is neither a STOP sign nor a give-way sign.',
     'Het statuut van voorrangsweg eindigt. Lees de borden aan het volgende kruispunt. Dit eindbord is zelf geen STOP-bord of bord om voorrang te verlenen.',
     'End of priority does not mean an automatic stop.', 'Einde voorrang betekent niet automatisch stoppen.', [19, 20])
note(67, 'B15', 'Priority at the next junction', 'Voorrang aan het volgende kruispunt',
     'The sign indicates priority at the junction it concerns. Do not assume that you remain on a priority road afterwards, and check any plate showing the route of the priority road.',
     'Dit bord geeft voorrang op het kruispunt waarop het betrekking heeft. Veronderstel niet dat je daarna op een voorrangsweg blijft. Controleer ook een eventueel onderbord dat het tracé aangeeft.',
     'Priority at one junction differs from a priority road.', 'Voorrang op één kruispunt is niet hetzelfde als een voorrangsweg.', [19, 21])
note(67, 'B17', 'Priority from the right', 'Voorrang van rechts',
     'At the junction ahead, apply priority from the right. A driver approaching from your right does not lose that priority merely by stopping; special rules such as giving way during a manoeuvre still apply.',
     'Op het kruispunt vóór je geldt voorrang van rechts. Een bestuurder van rechts verliest die voorrang niet enkel doordat hij stopt. Bijzondere regels, zoals voorrang verlenen bij een manoeuvre, blijven gelden.',
     'Look right and identify the actual movement.', 'Kijk rechts en herken de werkelijke beweging.', [20, 21])
note(67, 'B19', 'Give way to oncoming traffic at a narrow passage', 'Voorrang verlenen aan tegenverkeer bij een versmalling',
     'Let drivers coming from the opposite direction pass through the narrow section first. Wait before the passage when proceeding would force them to brake or leave insufficient room.',
     'Laat bestuurders uit de tegenovergestelde richting eerst door de smalle doorgang rijden. Wacht ervoor als oprijden hen zou doen remmen of te weinig ruimte zou laten.',
     'The red circle means you must give way.', 'De rode cirkel betekent dat jij voorrang moet verlenen.', [14, 19])
note(67, 'B21', 'Priority over oncoming traffic at a narrow passage', 'Voorrang op tegenverkeer bij een versmalling',
     'You have priority over drivers coming from the opposite direction at the narrow passage. Do not enter if it is already blocked or if doing so would cause danger.',
     'Je hebt aan de smalle doorgang voorrang op bestuurders uit de tegenovergestelde richting. Rijd niet op als de doorgang al geblokkeerd is of als dit gevaar zou veroorzaken.',
     'Priority does not make an occupied passage clear.', 'Voorrang maakt een bezette doorgang niet vrij.', [14, 19])
note(67, 'B22', 'Cyclist exception for turning right at a red light', 'Uitzondering voor fietsers die rechts afslaan bij rood',
     'Cyclists and speed-pedelec riders may turn right past red or amber here, but must give way to other road users. This exception does not permit a car driver to pass the red light.',
     'Fietsers en bestuurders van speedpedelecs mogen hier bij rood of oranjegeel rechts afslaan, maar moeten voorrang verlenen aan andere weggebruikers. Deze uitzondering laat een autobestuurder niet toe door rood te rijden.',
     'An exception for a bicycle is not an exception for a car.', 'Een fietsuitzondering geldt niet voor een auto.', [18, 3])
note(67, 'B23', 'Cyclist exception for going straight at a red light', 'Uitzondering voor fietsers die rechtdoor rijden bij rood',
     'Cyclists and speed-pedelec riders may continue straight past red or amber here, while giving way to other road users. Cars must still obey their traffic light.',
     'Fietsers en bestuurders van speedpedelecs mogen hier bij rood of oranjegeel rechtdoor rijden en moeten voorrang verlenen aan andere weggebruikers. Auto’s moeten hun verkeerslicht blijven volgen.',
     'Read the direction of the bicycle exception.', 'Lees ook de richting van de fietsuitzondering.', [18, 3])


# Prohibitions: distinguish direction, vehicle type, dimensions and duration.
note(68, 'C1', 'No entry in this direction', 'Verboden richting',
     'Do not enter this direction as a car driver. A supplementary plate may exempt certain road users, such as cyclists; their exception does not apply to your car.',
     'Rijd als autobestuurder deze richting niet in. Een onderbord kan bepaalde weggebruikers, zoals fietsers, uitzonderen. Hun uitzondering geldt niet voor jouw auto.',
     'Check who is exempt before treating an exception as yours.', 'Controleer voor wie de uitzondering geldt.', [23])
note(68, 'C3', 'Closed to drivers in both directions', 'Verboden toegang in beide richtingen',
     'The road is closed to drivers in both directions. Read any exception plate precisely; local access does not permit ordinary through traffic.',
     'De weg is in beide richtingen gesloten voor bestuurders. Lees elk uitzonderingsbord nauwkeurig. Toegang voor plaatselijk verkeer laat gewoon doorgaand verkeer niet toe.',
     'C1 blocks a direction; C3 blocks access in both directions.', 'C1 verbiedt een richting; C3 verbiedt toegang in beide richtingen.', [23])
note(68, 'C5', 'No cars or other specified multi-wheel motor vehicles', 'Geen motorvoertuigen met meer dan twee wielen',
     'This restriction covers motor vehicles with more than two wheels and motorcycles with a sidecar, including an ordinary car. Read any occupancy exception or supplementary plate rather than assuming the symbol concerns cars only.',
     'Dit verbod geldt voor motorvoertuigen met meer dan twee wielen en motorfietsen met zijspan, dus ook voor een gewone auto. Lees een eventuele bezettingsuitzondering of een onderbord; het symbool gaat niet uitsluitend over personenauto’s.',
     'A car symbol can define a wider vehicle category.', 'Een autosymbool kan een ruimere voertuigcategorie aanduiden.', [23, 9])
note(68, 'C21', 'Maximum actual laden mass', 'Maximum massa in beladen toestand',
     'Do not enter if the vehicle’s actual mass, including its current load, exceeds the number shown. This differs from a limit based on maximum authorised mass on the registration documents.',
     'Rijd niet binnen als de werkelijke massa van het voertuig, met de huidige lading, hoger is dan het aangegeven getal. Dit verschilt van een grens op basis van de maximale toegelaten massa in de voertuigdocumenten.',
     'C21: the vehicle as it weighs now.', 'C21: wat het voertuig nu werkelijk weegt.', [23, 9, 10])
note(68, 'C23', 'Goods vehicles prohibited', 'Toegang verboden voor goederenvoertuigen',
     'This restriction covers motor vehicles and combinations designed and built to carry goods, including a goods van. If a mass is shown on a supplementary plate, the restriction concerns maximum authorised mass above that figure.',
     'Dit verbod geldt voor motorvoertuigen en slepen ontworpen en gebouwd voor goederenvervoer, ook een bestelwagen. Een massa op een onderbord beperkt het verbod tot voertuigen of slepen met een maximale toegelaten massa boven die grens.',
     'A van can be a goods vehicle even when empty.', 'Een lege bestelwagen blijft een goederenvoertuig.', [23, 9])
note(68, 'C25', 'Maximum length including the load', 'Maximum lengte met lading',
     'Do not enter if the vehicle or vehicle combination is longer than the number shown. Include any projecting load in the measurement.',
     'Rijd niet binnen als het voertuig of de sleep langer is dan het aangegeven getal. Tel uitstekende lading mee bij de meting.',
     'The load counts towards the length.', 'De lading telt mee in de lengte.', [23, 10])
note(68, 'C27', 'Maximum width including the load', 'Maximum breedte met lading',
     'Do not enter if the vehicle’s width, including its load, exceeds the number shown. A careful driving style does not make an oversized vehicle exempt.',
     'Rijd niet binnen als de breedte van het voertuig met zijn lading groter is dan het aangegeven getal. Voorzichtig rijden geeft een te breed voertuig geen uitzondering.',
     'Check the full width before entering.', 'Controleer de volledige breedte vóór je oprijdt.', [23, 10])
note(68, 'C29', 'Maximum height including the load', 'Maximum hoogte met lading',
     'Do not enter if the vehicle’s height, including its load, exceeds the number shown. Remember roof boxes, bicycles or other equipment carried on the roof.',
     'Rijd niet binnen als het voertuig met zijn lading hoger is dan het aangegeven getal. Denk ook aan een dakkoffer, fietsen of andere uitrusting op het dak.',
     'Roof equipment changes your total height.', 'Dakuitrusting verandert je totale hoogte.', [23, 10])
note(68, 'C31a en C31b', 'Turning in the indicated direction prohibited', 'Afslaan in de aangegeven richting verboden',
     'At the next junction, do not turn in the direction shown by the crossed-out arrow. Read any exception plate; this is not a general ban on every turn farther along the road.',
     'Sla op het volgende kruispunt niet af in de richting van de doorgestreepte pijl. Lees een eventueel uitzonderingsbord. Dit is geen algemeen afslagverbod voor alle verdere kruispunten.',
     'The restriction concerns the next junction.', 'Het verbod geldt op het volgende kruispunt.', [23, 21])
note(68, 'C33', 'U-turns prohibited', 'Keren verboden',
     'From this sign through the next junction, do not turn around. Choose a legal route rather than reversing or using the junction to make a prohibited U-turn.',
     'Vanaf dit bord tot en met het volgende kruispunt mag je niet keren. Kies een toegelaten route in plaats van achteruit te rijden of op het kruispunt een verboden keerbeweging te maken.',
     'The ban includes the next junction.', 'Het verbod omvat ook het volgende kruispunt.', [23, 21])
note(68, 'C35', 'Specified left overtaking prohibited', 'Bepaald links inhalen verboden',
     'From this sign through the next junction, do not overtake a drawn vehicle or a vehicle with more than two wheels on the left. Passing a two-wheeled bicycle is not forbidden by this sign alone, but all other overtaking rules still apply.',
     'Vanaf dit bord tot en met het volgende kruispunt mag je een gespan of een voertuig met meer dan twee wielen niet links inhalen. Een tweewielige fiets inhalen is niet door dit bord alleen verboden; alle andere inhaalregels blijven gelden.',
     'Read which vehicle is being overtaken.', 'Kijk welk voertuig wordt ingehaald.', [15, 16])
note(68, 'C37', 'End of the C35 overtaking restriction', 'Einde van het inhaalverbod C35',
     'The particular restriction imposed by C35 ends here. Only overtake if visibility, markings, crossings and the other overtaking rules allow it.',
     'Het specifieke verbod van C35 eindigt hier. Haal alleen in als het zicht, de markeringen, oversteekplaatsen en de overige inhaalregels dit toelaten.',
     'End of one ban is not automatic permission to overtake.', 'Einde van één verbod geeft niet automatisch toelating om in te halen.', [15, 16])
note(68, 'C39', 'Overtaking restriction for heavier goods transport', 'Inhaalverbod voor zwaarder goederenvervoer',
     'This left-overtaking restriction applies to drivers of vehicles or combinations used for goods transport with maximum authorised mass over 3,500 kg. It concerns overtaking a drawn vehicle or a vehicle with more than two wheels, through the next junction.',
     'Dit links-inhaalverbod geldt voor bestuurders van voertuigen of slepen gebruikt voor goederenvervoer met een maximale toegelaten massa boven 3.500 kg. Het betreft het inhalen van een gespan of een voertuig met meer dan twee wielen, tot en met het volgende kruispunt.',
     'C39 concerns the overtaking driver’s vehicle and its MAM.', 'C39 kijkt naar het inhalende voertuig en zijn MTM.', [16, 9])
note(68, 'C43', 'Maximum speed shown', 'Aangegeven maximumsnelheid',
     'Do not exceed the displayed speed. An ordinary C43 has the end conditions listed in article 68.3, including the next junction or relevant replacement/end signs; a speed-zone rule continues to its zone end instead.',
     'Overschrijd de aangegeven snelheid niet. Voor een gewoon C43 gelden de eindvoorwaarden van artikel 68.3, waaronder het volgende kruispunt of toepasselijke vervangings- of eindborden. Een snelheidszone blijft daarentegen gelden tot het einde van de zone.',
     'Distinguish a local speed sign from a speed-zone sign.', 'Onderscheid een gewoon snelheidsbord van een zonebord.', [12, 5])
note(68, 'C45', 'End of the posted speed restriction', 'Einde van de aangeduide snelheidsbeperking',
     'The C43 speed restriction shown ends. Determine the new limit from the road type, region and any continuing zone or other signs; do not assume the limit becomes 120 km/h.',
     'De aangegeven snelheidsbeperking van C43 eindigt. Bepaal de nieuwe limiet aan de hand van het wegtype, het gewest en doorlopende zones of andere borden. Veronderstel niet dat je nu 120 km/u mag rijden.',
     'An end sign sends you back to the applicable rules.', 'Een eindbord verwijst je terug naar de toepasselijke regels.', [12, 5])
note(68, 'C46', 'End of local restrictions on moving vehicles', 'Einde van plaatselijke verboden voor rijdende voertuigen',
     'Local prohibitions imposed on moving vehicles end. General road rules, road-type rules and parking restrictions still need to be respected.',
     'De plaatselijke verboden voor voertuigen in beweging eindigen. Algemene verkeersregels, regels van het wegtype en parkeerbeperkingen moet je nog steeds naleven.',
     'General rules remain after a local restriction ends.', 'Algemene regels blijven gelden na een plaatselijk verbod.', [12, 16, 23])


# Mandatory signs and paths.
note(69, 'D1', 'Follow the arrow', 'Volg de pijl',
     'Follow the indicated direction. If a sign with a straight arrow is mounted on an obstacle, pass it on the side indicated; a blocked permitted side is a reason to wait, not to take the forbidden side.',
     'Volg de aangegeven richting. Staat een bord met een niet-gebogen pijl op een hindernis, dan moet je langs de aangeduide kant voorbijrijden. Is die kant geblokkeerd, wacht dan in plaats van de verboden kant te nemen.',
     'The position of the sign matters as well as its arrow.', 'De plaats van het bord telt mee naast de pijl.', [24, 14])
note(69, 'D3', 'Choose one of the indicated directions', 'Kies één van de aangegeven richtingen',
     'Follow one of the arrows. A navigation instruction or a clear road does not permit a direction that the sign does not offer; check any lawful exception plate.',
     'Volg één van de pijlen. Een navigatie-instructie of een lege weg geeft geen toelating voor een richting die het bord niet aanbiedt. Controleer een eventueel geldig uitzonderingsbord.',
     'Navigation must fit the permitted directions.', 'Navigatie moet passen binnen de toegelaten richtingen.', [24, 21])
note(69, 'D5', 'Mandatory circulation around the island', 'Verplicht rondgaand verkeer',
     'Follow the arrows around the central island. At a Belgian roundabout, the entrance give-way or STOP signs make you yield to circulating traffic; D5 itself indicates the required circulation.',
     'Volg de pijlen rond het middeneiland. Aan een Belgische rotonde moet je door de voorrangs- of STOP-borden aan de toegang voorrang verlenen aan het rondgaande verkeer. D5 zelf geeft de verplichte rijrichting aan.',
     'Circulation and entrance priority are separate instructions.', 'Rijrichting en voorrang aan de toegang zijn afzonderlijke opdrachten.', [19, 24])
note(69, 'D7', 'Mandatory cycle path', 'Verplicht fietspad',
     'This identifies a cycle path for its permitted users, not a lane for a car. Cross it only where a lawful manoeuvre requires it, giving way to its users; read supplementary plates for moped and speed-pedelec rules.',
     'Dit duidt een fietspad aan voor de toegelaten gebruikers, geen rijstrook voor een auto. Kruis het alleen waar een toegelaten manoeuvre dit nodig maakt en verleen voorrang aan de gebruikers. Lees de onderborden voor bromfietsers en speedpedelecs.',
     'A car may cross lawfully; it may not use it as a traffic lane.', 'Een auto kan het rechtmatig kruisen, maar niet als rijstrook gebruiken.', [3, 21])
note(69, 'D9', 'Separated pedestrian and cycle parts', 'Gescheiden delen voor voetgangers en fietsers',
     'The symbols indicate separate parts reserved for pedestrians and for the permitted cycle-path users. Keep a car out of both parts and give way when crossing them for a lawful manoeuvre.',
     'De symbolen geven afzonderlijke delen aan voor voetgangers en voor de toegelaten fietspadgebruikers. Gebruik geen van beide delen met een auto en verleen voorrang als je ze voor een toegelaten manoeuvre kruist.',
     'The separation line is part of the message.', 'De scheidingslijn maakt deel uit van de boodschap.', [3, 7, 21])
note(69, 'D10', 'Shared pedestrian and cycle space', 'Gedeeld deel voor voetgangers en fietsers',
     'This space is reserved for pedestrians and cyclists, without the separated halves shown on D9. It is not a route for ordinary car traffic; be alert to both groups when crossing their path lawfully.',
     'Dit deel is voorbehouden voor voetgangers en fietsers, zonder de afzonderlijke helften van D9. Het is geen route voor gewoon autoverkeer. Let op beide groepen als je hun route rechtmatig kruist.',
     'D9 separates users; D10 shows a shared space.', 'D9 scheidt de gebruikers; D10 duidt gedeelde ruimte aan.', [3, 7, 21])


# Stopping and parking: actual activity matters, not duration or driver presence.
note(70, 'E1', 'No parking', 'Parkeerverbod',
     'Do not park on the side covered by the sign. Immediate loading, unloading or letting people in or out can count as stopping and is not banned by E1 alone; other stopping prohibitions still apply.',
     'Parkeer niet aan de kant waarop het bord geldt. Onmiddellijk laden, lossen of personen laten in- of uitstappen kan stilstaan zijn en is niet door E1 alleen verboden. Andere stilstandverboden blijven gelden.',
     'Waiting is parking even when you stay in the car.', 'Wachten is parkeren, ook als je in de auto blijft.', [25, 26])
note(70, 'E3', 'No stopping or parking', 'Stilstaan en parkeren verboden',
     'Do not stop to load goods or let a passenger out on the side covered by the sign. A necessary stop for a red light or traffic is different from voluntarily stopping here.',
     'Stop aan de betrokken kant niet om te laden of een passagier te laten uitstappen. Een noodzakelijke stop voor rood of voor het verkeer is iets anders dan hier vrijwillig stilstaan.',
     'A short passenger drop-off is still prohibited.', 'Ook kort een passagier laten uitstappen is verboden.', [25, 26])
note(70, 'E5', 'No parking on days 1 to 15', 'Parkeerverbod van de 1e tot de 15e',
     'Parking is prohibited on this side from the first through the fifteenth day of the month. For alternating parking, change sides on the last day of the period between 19:30 and 20:00, and read any disc or payment plate.',
     'Aan deze kant is parkeren verboden van de eerste tot en met de vijftiende dag van de maand. Wissel bij beurtelings parkeren op de laatste dag van de periode tussen 19.30 en 20.00 uur van kant. Lees ook een onderbord over schijf of betaling.',
     'The numeral I is a prohibited half-month, not a parking permission.', 'Het cijfer I duidt de verboden halve maand aan.', [26, 27])
note(70, 'E7', 'No parking on days 16 to the month’s end', 'Parkeerverbod van de 16e tot het einde van de maand',
     'Parking is prohibited on this side from the sixteenth through the last day of the month. Change sides on the last day of the period between 19:30 and 20:00; additional disc or payment conditions may apply.',
     'Aan deze kant is parkeren verboden van de zestiende tot en met de laatste dag van de maand. Wissel op de laatste dag van de periode tussen 19.30 en 20.00 uur van kant. Extra voorwaarden over schijf of betaling kunnen gelden.',
     'Check the date and the side before leaving the car.', 'Controleer de datum en de kant vóór je de auto verlaat.', [26, 27])
note(70, 'E9a', 'Parking permitted under the indicated conditions', 'Parkeren toegelaten volgens de aangegeven voorwaarden',
     'Parking is indicated here. Read plates for permitted vehicles, payment, disc use, residents, a parking card or charging requirements; a P does not remove the conditions shown with it.',
     'Hier wordt parkeergelegenheid aangeduid. Lees de onderborden over voertuigen, betaling, parkeerschijf, bewoners, parkeerkaart of laden. Een P heft de bijbehorende voorwaarden niet op.',
     'Read the whole sign assembly before parking.', 'Lees de volledige combinatie vóór je parkeert.', [26, 27])
note(70, 'E9b', 'Parking for the listed passenger-vehicle categories', 'Parkeren voor de aangeduide categorieën personenvoertuigen',
     'Parking is reserved for motorcycles, passenger cars, dual-purpose cars and minibuses. A goods van is not automatically in one of these categories just because it fits the space.',
     'Parkeren is voorbehouden voor motorfietsen, personenauto’s, auto’s voor dubbel gebruik en minibussen. Een bestelwagen valt daar niet automatisch onder omdat hij in het vak past.',
     'Vehicle category matters, not only size.', 'De voertuigcategorie telt, niet alleen de afmetingen.', [26, 9])


# Information signs that introduce rules or a useful action.
note(71, 'F1a en F1b|brussels', 'Built-up area begins in Brussels', 'Begin bebouwde kom in Brussel',
     'In Brussels, the ordinary built-up-area maximum is 30 km/h unless signs indicate another limit. The built-up-area boundary comes from these signs, not from how many houses you see.',
     'In Brussel geldt binnen de bebouwde kom gewoonlijk maximaal 30 km/u, tenzij borden een andere limiet aangeven. Deze borden bepalen de grens, niet het aantal huizen dat je ziet.',
     'Brussels built-up-area default: 30 km/h.', 'Standaard binnen de Brusselse bebouwde kom: 30 km/u.', [5, 12])
note(71, 'F1a en F1b|flanders', 'Built-up area begins in Flanders or Wallonia', 'Begin bebouwde kom in Vlaanderen of Wallonië',
     'In Flanders and Wallonia, the ordinary built-up-area maximum is 50 km/h unless a sign or zone imposes another limit. The sign defines the boundary; a place-name sign alone is not the same sign.',
     'In Vlaanderen en Wallonië geldt binnen de bebouwde kom gewoonlijk maximaal 50 km/u, tenzij een bord of zone een andere limiet oplegt. Het bord bepaalt de grens; een gewoon plaatsnaambord is niet hetzelfde bord.',
     'Check the region, the boundary and any speed zone.', 'Controleer het gewest, de grens en eventuele snelheidszones.', [5, 12])
note(71, 'F3a en F3b', 'Built-up area ends', 'Einde van de bebouwde kom',
     'The built-up-area rules end. Determine your new speed limit from the region, road type and any continuing signs or zones; leaving town does not always mean 90 km/h.',
     'De regels van de bebouwde kom eindigen. Bepaal je nieuwe maximum aan de hand van het gewest, wegtype en eventuele doorlopende borden of zones. Buiten de bebouwde kom is het niet overal 90 km/u.',
     'Outside-town speed depends on more than this end sign.', 'De snelheid buiten de kom hangt van meer af dan dit eindbord.', [5, 12])
note(71, 'F4a', 'Zone 30 begins', 'Begin zone 30',
     'The maximum is 30 km/h throughout the zone, including across junctions, until its end sign. Within the zone, choose a still lower speed when people, visibility or road conditions require it.',
     'In de hele zone geldt maximaal 30 km/u, ook voorbij kruispunten, tot het eindbord. Rijd binnen de zone nog langzamer als mensen, zicht of wegomstandigheden dit nodig maken.',
     'A junction does not end zone 30.', 'Een kruispunt beëindigt de zone 30 niet.', [6, 12])
note(71, 'F4b', 'Zone 30 ends', 'Einde zone 30',
     'The particular 30 km/h zone ends. Apply the limit of the surrounding road or continuing zone and check for other restrictions before accelerating.',
     'Deze zone 30 eindigt. Pas de limiet van de omliggende weg of doorlopende zone toe en controleer andere beperkingen vóór je versnelt.',
     'Read the next applicable limit, not just the crossed-out 30.', 'Bepaal de volgende limiet, niet alleen de doorgestreepte 30.', [6, 12])
note(71, 'F5', 'Motorway begins', 'Begin autosnelweg',
     'Motorway rules begin here. An ordinary car is normally limited to 120 km/h unless a lower limit applies; the vehicle must be capable of reaching 70 km/h on level ground to be admitted, and entering traffic must give way.',
     'Hier beginnen de autosnelwegregels. Voor een gewone auto geldt gewoonlijk maximaal 120 km/u, tenzij een lagere limiet geldt. Het voertuig moet op een vlakke weg 70 km/u kunnen halen om toegelaten te zijn. Invoegend verkeer moet voorrang verlenen.',
     '70 km/h is an admission capability, not a compulsory congestion speed.', '70 km/u is een toelatingsvoorwaarde, geen verplichte filesnelheid.', [4, 12])
note(71, 'F7', 'Motorway ends', 'Einde autosnelweg',
     'The motorway rules end. Read the layout and signs for the road you enter, since lower limits, junctions and other road users may now be present.',
     'De autosnelwegregels eindigen. Lees de inrichting en borden van de weg die je oprijdt; lagere limieten, kruispunten en andere weggebruikers kunnen nu voorkomen.',
     'Adjust before the motorway environment ends.', 'Pas je rijgedrag aan vóór de autosnelwegomgeving eindigt.', [4, 5, 12])
note(71, 'F8', 'Tunnel', 'Tunnel',
     'This sign identifies a tunnel longer than 500 metres; a plate shows its length. Dipped headlights are a sensible safety precaution in tunnels. The legal lighting duty depends on darkness and visibility under article 30, rather than F8 alone. Keep room to stop if traffic slows.',
     'Dit bord duidt een tunnel van meer dan 500 meter aan; een onderbord vermeldt de lengte. Dimlichten zijn een verstandige veiligheidsmaatregel in tunnels. De wettelijke lichtplicht hangt volgens artikel 30 af van duisternis en zichtbaarheid, niet van F8 alleen. Houd ruimte om te stoppen als het verkeer vertraagt.',
     'Check lighting and stopping space before entering.', 'Controleer verlichting en stopruimte vóór je binnenrijdt.', [6, 11, 29])
note(71, 'F9', 'Road for motor vehicles', 'Autoweg',
     'Autoweg rules begin here; this is not automatically a motorway with a 120 km/h limit. Check the applicable regional road limit and speed signs, and remember that pedestrians, cyclists and mopeds are not admitted.',
     'Hier beginnen de autowegregels. Een autoweg is niet automatisch een autosnelweg met 120 km/u. Controleer de regionale limiet en snelheidsborden. Voetgangers, fietsers en bromfietsers zijn niet toegelaten.',
     'F9 tells you the road type, not a universal speed.', 'F9 zegt welk wegtype dit is, niet één vaste snelheid.', [5, 12])
note(71, 'F12a', 'Residential or home zone begins', 'Begin woonerf of erf',
     'Drive at no more than 20 km/h. Pedestrians may use the full width and children may play; do not endanger or hinder them. Park only where the applicable markings or signs permit it.',
     'Rijd maximaal 20 km/u. Voetgangers mogen de volledige breedte gebruiken en kinderen mogen spelen. Breng hen niet in gevaar en hinder hen niet. Parkeer alleen waar de toepasselijke markeringen of borden dit toelaten.',
     '20 km/h is a ceiling; people may require you to wait.', '20 km/u is een maximum; voor mensen moet je soms wachten.', [6, 7, 26])
note(71, 'F12b', 'Residential or home zone ends', 'Einde woonerf of erf',
     'The special zone rules end. When leaving, give way as required for a manoeuvre; do not assume that the end sign grants priority over the road you enter.',
     'De bijzondere regels van het erf eindigen. Verleen bij het verlaten voorrang zoals vereist voor een manoeuvre. Het eindbord geeft je geen voorrang op de weg die je oprijdt.',
     'Leaving an erf is a manoeuvre.', 'Een erf verlaten is een manoeuvre.', [6, 21])
note(71, 'F13', 'Choose the lane for your direction', 'Kies de rijstrook voor jouw richting',
     'Choose a lane in time according to the indicated directions and the arrows on the carriageway. Change lanes only safely, giving way where required; do not force a last-second correction.',
     'Kies tijdig een rijstrook volgens de aangegeven richtingen en de pijlen op de rijbaan. Wissel alleen veilig en verleen waar nodig voorrang. Forceer geen correctie op het laatste moment.',
     'Plan the lane before the junction.', 'Kies de rijstrook vóór het kruispunt.', [2, 21])
note(71, 'F14', 'Advanced stopping box for cycles and mopeds', 'Opstelvak voor fietsers en tweewielige bromfietsers',
     'At a red light, stop your car before the first stop line and leave the advanced box free. The space ahead is for the cyclists and two-wheeled mopeds indicated by the rule.',
     'Stop bij rood met je auto vóór de eerste stopstreep en houd het voorste vak vrij. Die ruimte is bestemd voor de fietsers en tweewielige bromfietsers waarop de regel betrekking heeft.',
     'The first stop line is the car’s line.', 'De eerste stopstreep is die voor de auto.', [2, 18, 3])
note(71, 'F17', 'Bus lane', 'Busstrook',
     'Check which users are admitted to the bus lane. An ordinary car may use it to pass a carriageway obstacle or to turn immediately before a junction, or cross it for the access movements in article 72.5. School transport and taxis remain admitted without their extra sign/word until 31 May 2027 under article 85.33.',
     'Controleer welke gebruikers toegang hebben tot de busstrook. Een gewone auto mag ze gebruiken voor een hindernis op de rijbaan of om vlak vóór een kruispunt af te slaan, of kruisen voor de toegangsbewegingen van artikel 72.5. Schoolvervoer en taxi’s blijven volgens artikel 85.33 tot 31 mei 2027 toegelaten zonder hun extra bord of woord.',
     'A bus lane’s limited exceptions do not make it an ordinary lane.', 'Beperkte uitzonderingen maken een busstrook geen gewone rijstrook.', [2, 21, 22])
note(71, 'F18', 'Special reserved track', 'Bijzondere overrijdbare bedding',
     'The reserved track has different rules from a bus lane. An ordinary car may cross it at junctions or for adjacent access, or use it to pass a carriageway obstacle under article 72.6; do not follow it merely to prepare a turn.',
     'De bijzondere overrijdbare bedding heeft andere regels dan een busstrook. Een gewone auto mag ze kruisen op kruispunten of voor aangrenzende toegang, of gebruiken om een hindernis op de rijbaan voorbij te rijden volgens artikel 72.6. Volg ze niet enkel om voor te sorteren.',
     'F17 and F18 do not have identical car exceptions.', 'F17 en F18 hebben niet dezelfde uitzonderingen voor auto’s.', [2, 21, 22])
note(71, 'F19', 'One-way public road', 'Openbare weg met eenrichtingsverkeer',
     'Traffic follows the indicated direction. Read the supplementary plate because cyclists or certain mopeds may legally approach against your direction; when turning left, still check mirrors, the blind spot and any counterflow users.',
     'Het verkeer volgt de aangegeven richting. Lees het onderbord: fietsers of bepaalde bromfietsers kunnen wettig tegen jouw richting in rijden. Controleer bij links afslaan spiegels, dode hoek en eventuele tegenliggers.',
     'One-way for your car does not always mean no oncoming cyclists.', 'Eenrichtingsverkeer voor je auto sluit tegenliggende fietsers niet altijd uit.', [21, 23, 3])
note(71, 'F45b', 'Dead end except for pedestrians and cyclists', 'Doodlopende weg behalve voor voetgangers en fietsers',
     'Your car route ends, although pedestrians and cyclists can continue. Do not follow a bicycle through the end or treat the sign as a ban on entering the street.',
     'Voor je auto loopt de route dood, maar voetgangers en fietsers kunnen verder. Volg een fiets niet door het einde. Het bord is op zichzelf geen verbod om de straat in te rijden.',
     'A dead end describes the route; it is not a no-entry sign.', 'Een doodlopend bord beschrijft de route; het is geen inrijverbod.', [6, 23])
note(71, 'F49', 'Pedestrian crossing here', 'Oversteekplaats voor voetgangers hier',
     'The sign identifies the crossing itself, unlike A21 which warns in advance. At an unregulated crossing, approach at moderate speed and give way to pedestrians crossing or about to enter.',
     'Het bord duidt de oversteekplaats zelf aan; A21 waarschuwt vooraf. Nader een niet-geregelde oversteekplaats met matige snelheid en verleen voorrang aan voetgangers die oversteken of willen gaan oversteken.',
     'A21 warns ahead; F49 identifies the crossing.', 'A21 kondigt aan; F49 duidt de oversteekplaats aan.', [7, 12])
note(71, 'F50', 'Cycle and moped crossing here', 'Oversteekplaats voor fietsers en bromfietsers hier',
     'Approach carefully and do not endanger users already crossing. An approaching cyclist at a separate cycle crossing does not automatically have pedestrian-style zebra-crossing priority; signals and the turning-across-cycle-path rules can change the situation.',
     'Nader voorzichtig en breng gebruikers die al oversteken niet in gevaar. Een naderende fietser aan een afzonderlijke fietsoversteekplaats heeft niet automatisch dezelfde voorrang als een voetganger op een zebrapad. Signalen en de regels voor afslaan over een fietspad kunnen de situatie veranderen.',
     'Identify the crossing and your manoeuvre.', 'Herken het soort oversteekplaats en je manoeuvre.', [3, 21])
note(71, 'F52bis', 'Tunnel escape route', 'Vluchtroute in een tunnel',
     'The arrow points towards the nearest emergency exit and the number gives the distance in metres. In an evacuation, use the signed pedestrian escape route; it is not an instruction to reverse or turn your car around.',
     'De pijl wijst naar de dichtstbijzijnde nooduitgang; het getal geeft de afstand in meter. Gebruik bij een evacuatie de aangeduide vluchtroute te voet. Het bord is geen opdracht om je auto achteruit te rijden of te keren.',
     'Follow the escape route on foot when evacuation is needed.', 'Volg bij een evacuatie de vluchtroute te voet.', [29, 6])
note(71, 'F87', 'Raised feature at this location', 'Verhoogde inrichting op deze plaats',
     'This identifies the raised feature. Where article 22ter applies, slow to no more than 30 km/h. Do not overtake a car or the other vehicles specified in article 17.2 on the left, and do not stop or park on the feature.',
     'Dit duidt de verhoogde inrichting aan. Waar artikel 22ter geldt, rijd je maximaal 30 km/u. Haal een auto of de andere voertuigen genoemd in artikel 17.2 niet links in en sta of parkeer niet op de inrichting.',
     'A lower general limit still remains binding.', 'Een lagere algemene limiet blijft gelden.', [6, 12, 16, 25])
note(71, 'F111', 'Cycle zone begins', 'Begin fietszone',
     'The maximum is 30 km/h and motor vehicles may not overtake cyclists. The cycle-zone rules continue beyond junctions until the end sign; cyclists may use the full one-way carriageway or the right half of a two-way carriageway.',
     'Er geldt maximaal 30 km/u en motorvoertuigen mogen fietsers niet inhalen. De regels lopen voorbij kruispunten door tot het eindbord. Fietsers mogen de hele eenrichtingsrijbaan gebruiken of de rechterhelft van een tweerichtingsrijbaan.',
     '30 km/h and stay behind cyclists until the zone ends.', '30 km/u en achter fietsers blijven tot de zone eindigt.', [3, 6, 12, 16])
note(71, 'F113', 'Cycle zone ends', 'Einde fietszone',
     'The cycle-zone rules end. Overtaking may become possible, but only if the road markings, visibility, space and other restrictions permit it.',
     'De fietszone eindigt. Inhalen kan opnieuw mogelijk worden, maar alleen als de markeringen, het zicht, de ruimte en de overige beperkingen het toelaten.',
     'The end sign removes the zone rule, not the safety checks.', 'Het eindbord beëindigt de zone, niet je veiligheidscontroles.', [3, 15, 16])


# Provision diagrams (IDs are resolved to the importer's stable row IDs).
note(72, '72.2', 'Continuous white lane line', 'Witte doorlopende rijstrookstreep',
     'Do not cross a continuous line dividing lanes. If it separates opposite directions, do not drive to its left. Distinguish this lane line from an edge line, whose legal meaning is different.',
     'Overschrijd een doorlopende streep die rijstroken verdeelt niet. Scheidt ze de rijrichtingen, rijd dan ook niet links ervan. Onderscheid deze rijstrookstreep van een randstreep, die een andere betekenis heeft.',
     'Identify what the line separates before applying the rule.', 'Herken wat de streep scheidt vóór je de regel toepast.', [2, 16])
note(72, '72.3', 'Broken white lane line', 'Witte onderbroken rijstrookstreep',
     'A broken lane line may be crossed for the permitted movements, such as changing lanes or overtaking, when safe. Shorter strokes placed closer together warn that a continuous line is approaching.',
     'Je mag een onderbroken rijstrookstreep overschrijden voor toegelaten bewegingen, zoals veilig wisselen van rijstrook of inhalen. Kortere trekken dichter bij elkaar kondigen een doorlopende streep aan.',
     'A broken line permits a movement, not an unsafe gap.', 'Een onderbroken streep laat geen onveilige beweging toe.', [2, 15, 21])
note(72, '72.4', 'Continuous and broken lines together', 'Doorlopende en onderbroken streep naast elkaar',
     'Obey the line on your side. If you lawfully crossed from the broken-line side to overtake, article 72.4 allows you to cross back to regain your normal position.',
     'Volg de streep aan jouw kant. Als je vanaf de onderbroken kant rechtmatig overschreed om in te halen, laat artikel 72.4 toe opnieuw over te steken om je normale plaats te hernemen.',
     'Your side governs departure; the rule allows a lawful return.', 'Jouw kant bepaalt het vertrek; rechtmatig terugkeren is mogelijk.', [2, 15])
note(73, '73.4', 'Temporary orange markings', 'Voorlopige oranje markeringen',
     'Follow the temporary orange lane markings at roadworks. They replace conflicting white longitudinal markings at the same location; an orange continuous line still means you must not cross it.',
     'Volg bij werken de voorlopige oranje rijstrookmarkeringen. Ze maken de witte overlangse markeringen op dezelfde plaats waardeloos. Ook een oranje doorlopende streep mag je niet overschrijden.',
     'Orange temporary lane markings govern the changed layout.', 'De oranje markeringen regelen de tijdelijke inrichting.', [2])
note(74, '74', 'Marked cycle path', 'Fietspad aangeduid door markeringen',
     'Two parallel broken white lines enclosing a strip too narrow for motor traffic identify a cycle path. Red paint alone does not create one; do not drive or stop on a cycle path as though it were an ordinary traffic lane.',
     'Twee evenwijdige witte onderbroken strepen rond een deel dat te smal is voor autoverkeer duiden een fietspad aan. Rode verf alleen vormt geen fietspad. Gebruik het niet als gewone rijstrook en sta er niet op stil.',
     'Legal markings matter more than surfacing colour.', 'De wettelijke markeringen tellen meer dan de kleur.', [2, 3, 25])
note(75, '75.1.2', 'Yellow broken edge line', 'Gele onderbroken randstreep',
     'Parking on the carriageway along this yellow broken line is prohibited. Immediate loading or passenger exchange is not banned by the line alone, but other stopping prohibitions and danger rules still apply.',
     'Parkeren op de rijbaan langs deze gele onderbroken streep is verboden. Onmiddellijk laden of personen laten in- of uitstappen is niet door de streep alleen verboden. Andere stilstandverboden en veiligheidsregels blijven gelden.',
     'The yellow broken edge line prohibits parking.', 'De gele onderbroken randstreep verbiedt parkeren.', [25, 26])
note(75, '75.2', 'Wide white line beside a parking strip', 'Brede witte streep langs een parkeerstrook',
     'This wide line can mark the imaginary carriageway edge, with the area beyond reserved for stopping and parking, except on motorways and autowegen. It has a different meaning from a continuous line dividing traffic lanes; check other parking restrictions.',
     'Deze brede streep kan de denkbeeldige rijbaanrand aanduiden. Het deel ernaast is dan voor stilstaan en parkeren, behalve op autosnelwegen en autowegen. Dit is iets anders dan een doorlopende rijstrookstreep. Controleer ook andere parkeerbeperkingen.',
     'An edge line and a lane-dividing line are different.', 'Een randstreep en een rijstrookstreep zijn verschillend.', [2, 25])
note(75, '75.3', 'Central carriageway and side strips', 'Middenrijbaan en zijdelingse stroken',
     'The paired short broken markings show the central carriageway. Articles 15.3 and 16.5 permit use of the side strip when meeting or overtaking is difficult because of the carriageway width, provided users there are not endangered. It is not an extra ordinary lane.',
     'De dubbele korte onderbroken trekken bakenen de middenrijbaan af. Artikelen 15.3 en 16.5 laten gebruik van de zijdelingse strook toe wanneer kruisen of inhalen moeilijk is door de rijbaanbreedte, zonder de gebruikers daar in gevaar te brengen. Het is geen extra gewone rijstrook.',
     'Check side-strip users before moving out.', 'Controleer gebruikers van de zijdelingse strook vóór je uitwijkt.', [2, 14, 3])


# Road definitions often show the start and end signs together.
note(2, '2.3', 'Motorway begins and ends', 'Begin en einde autosnelweg',
     'F5 marks the beginning or entrance of a motorway; F7 marks its end. Apply motorway rules between these signs and use the designated entrance and exit routes.',
     'F5 duidt het begin of de oprit van een autosnelweg aan; F7 het einde. Pas tussen deze borden de autosnelwegregels toe en gebruik de aangeduide op- en afritten.',
     'The crossed-out sign ends this road type.', 'Het doorgestreepte bord beëindigt dit wegtype.', [4, 5])
note(2, '2.4', 'Autoweg begins and ends', 'Begin en einde autoweg',
     'F9 marks an autoweg and F11 its end. The car symbol identifies the road type; it does not by itself give a universal speed limit for every autoweg layout.',
     'F9 duidt een autoweg aan en F11 het einde. Het autosymbool duidt het wegtype aan; het legt niet voor elke inrichting van een autoweg dezelfde snelheid op.',
     'Check the road layout and speed signs too.', 'Controleer ook de weginrichting en snelheidsborden.', [5])
note(2, '2.7', 'Recognise the cycle path', 'Herken het fietspad',
     'D7 and D9 identify a cycle path, which is separate from the carriageway. Read the symbols and layout; when turning across it, check for cyclists and the applicable priority rules.',
     'D7 en D9 duiden een fietspad aan, dat geen deel uitmaakt van de rijbaan. Lees de symbolen en de indeling. Controleer bij afslaan over het fietspad fietsers en de toepasselijke voorrangsregels.',
     'A cycle path is not an extra car lane.', 'Een fietspad is geen extra autorijstrook.', [3, 21])
note(2, '2.12', 'Built-up area: current and old models', 'Bebouwde kom: huidige en oude modellen',
     'Current F1a/F1b silhouette signs mark entry and F3a/F3b mark exit. The older name-only F1/F3 pictures remain in this definition, but article 85.2 allowed them only until 1 June 2015. The normal built-up limit is 50 km/h in Flanders and Wallonia, 30 in Brussels, unless another limit applies.',
     'De huidige silhouetborden F1a/F1b duiden het begin aan en F3a/F3b het einde. De oude F1/F3 met alleen een plaatsnaam staan nog in deze definitie, maar artikel 85.2 liet ze slechts tot 1 juni 2015 toe. Normaal geldt binnen de bebouwde kom 50 km/u in Vlaanderen en Wallonië en 30 in Brussel, tenzij een andere limiet geldt.',
     'Learn the current silhouettes; check region and posted limit.', 'Leer de huidige silhouetten; controleer het gewest en de aangeduide limiet.', [5, 12], ['historical', 'verouderd'])
note(2, '2.32', 'Erf or woonerf begins and ends', 'Begin en einde erf of woonerf',
     'F12a marks entry into an erf or woonerf and F12b marks exit. Inside, the maximum is 20 km/h and pedestrians may use the full road width. Parking is allowed only in the designated places under article 22bis.',
     'F12a duidt het begin van een erf of woonerf aan en F12b het einde. Binnen geldt maximaal 20 km/u en mogen voetgangers de hele wegbreedte gebruiken. Parkeren mag alleen op de aangeduide plaatsen volgens artikel 22bis.',
     '20 km/h and space for pedestrians.', '20 km/u en ruimte voor voetgangers.', [6, 7, 12, 25])
note(2, '2.37', 'School environment in a 30 zone', 'Schoolomgeving in een zone 30',
     'F4a and F4b mark the beginning and end of the zone; A23 adds the warning about children. Slow before entering and watch for children whose movements can be difficult to predict.',
     'F4a en F4b duiden het begin en einde van de zone aan; A23 waarschuwt voor kinderen. Vertraag vóór je binnenrijdt en let op kinderen die onverwacht kunnen bewegen.',
     'The zone signs set the extent; the triangle warns of children.', 'De zoneborden bepalen het gebied; de driehoek waarschuwt voor kinderen.', [6, 7, 12])
note(2, '2.39', 'Recognise a roundabout', 'Herken een rotonde',
     'D5 identifies circulation around the central island. At the entrances, B1 means give way and B5 means stop and give way. Check the entry sign before entering the circulating traffic.',
     'D5 duidt het verkeer rond het middeneiland aan. Aan de toegang betekent B1 voorrang verlenen en B5 stoppen en voorrang verlenen. Controleer het toegangsbord vóór je invoegt.',
     'The blue arrows show direction; the entry sign controls priority.', 'De blauwe pijlen tonen de richting; het toegangsbord regelt de voorrang.', [19, 20, 24])
note(2, '2.61', 'Cycle-zone boundaries', 'Grenzen van een fietszone',
     'F111 starts the cycle zone and F113 ends it. The maximum is 30 km/h and motor vehicles may not overtake cyclists. Passing a junction does not end the zone.',
     'F111 begint de fietszone en F113 beëindigt ze. Er geldt maximaal 30 km/u en motorvoertuigen mogen fietsers niet inhalen. Een kruispunt beëindigt de zone niet.',
     'Wait for the end sign.', 'Wacht op het eindbord.', [3, 6, 12, 16])
note(2, '2.63', 'Low-emission zone boundaries', 'Grenzen van een lage-emissiezone',
     'F117 and F118 mark the beginning and end of a low-emission zone. Admission depends on the applicable local vehicle rules; check eligibility or registration before driving into the zone.',
     'F117 en F118 duiden het begin en einde van een lage-emissiezone aan. De toegang hangt af van de plaatselijke voertuigregels. Controleer toelating of registratie vóór je de zone inrijdt.',
     'The sign marks the zone; check its local admission rules.', 'Het bord duidt de zone aan; controleer de plaatselijke toegangsregels.', [6])

note(2, '2.34', 'Reserved paths: start and end', 'Voorbehouden wegen: begin en einde',
     'The F99 signs show which users the path is reserved for; F101 ends that road type. F99b separates the pictured users into parts. Ordinary cars need an applicable legal access exception, rather than treating the path as a shortcut.',
     'De F99-borden tonen voor welke gebruikers de weg is voorbehouden; F101 beëindigt dat wegtype. F99b deelt de afgebeelde gebruikers over afzonderlijke delen in. Een gewone auto heeft een toepasselijke wettelijke toegangsuitzondering nodig en mag de weg niet zomaar als kortere route gebruiken.',
     'Read the symbols and any access exception.', 'Lees de symbolen en een eventuele toegangsuitzondering.', [3, 6, 7])
note(2, '2.35', 'Pedestrian zone begins and ends', 'Begin en einde voetgangerszone',
     'F103 starts the pedestrian zone and F105 ends it. Motor-vehicle access is limited to the cases allowed under article 22sexies, such as the categories and times indicated at the entrance. Check before entering.',
     'F103 begint de voetgangerszone en F105 beëindigt ze. Motorvoertuigen hebben alleen toegang in de gevallen van artikel 22sexies, zoals de categorieën en uren die aan de toegang staan. Controleer dit vóór je binnenrijdt.',
     'A pedestrian zone requires an access check.', 'Controleer je toegangsrecht tot een voetgangerszone.', [6, 7, 23])
note(2, '2.36', 'Temporary play street', 'Tijdelijke speelstraat',
     'The barrier, C3 and speelstraat plate identify a temporary play street during the stated hours. Only the permitted users may enter; admitted drivers move at walking pace and give way to people playing.',
     'Het hek, C3 en het onderbord speelstraat duiden tijdens de vermelde uren een tijdelijke speelstraat aan. Alleen de toegelaten gebruikers mogen binnen. Toegelaten bestuurders rijden stapvoets en geven voorrang aan spelende personen.',
     'An open gap is not permission to enter.', 'Een opening in het hek geeft geen toegangsrecht.', [6, 7, 23])
note(2, '2.49', 'Holiday zone', 'Vakantiezone',
     'This zone warns of many pedestrians and cyclists, including on the carriageway. Read the actual zone speed signs: the source shows 30-zone signs inside a built-up area, or zonal 50/70 outside it with a holiday-zone warning.',
     'Deze zone waarschuwt voor veel voetgangers en fietsers, ook op de rijbaan. Lees de echte zonesnelheidsborden: de bron toont zone 30 binnen de bebouwde kom of zonaal 50/70 erbuiten met een waarschuwing voor de vakantiezone.',
     'Adapt to people on the road and the posted zone limit.', 'Pas je aan mensen op de weg en de aangeduide zonelimiet aan.', [6, 7, 12])
note(2, '2.68', 'Temporary school street', 'Tijdelijke schoolstraat',
     'C3 with schoolstraat excludes motor vehicles temporarily during the stated hours, subject to the applicable exceptions. Check the plate and authorised directions before entering; protect people walking and cycling near the school.',
     'C3 met schoolstraat weert motorvoertuigen tijdelijk tijdens de vermelde uren, behoudens de toepasselijke uitzonderingen. Controleer het onderbord en de aanwijzingen vóór je binnenrijdt en bescherm voetgangers en fietsers bij de school.',
     'A school street is an access rule, not just a warning.', 'Een schoolstraat regelt de toegang en waarschuwt niet alleen.', [6, 7, 23])
note(2, '2.69', 'Airport-area boundaries', 'Grenzen van een luchthavengebied',
     'F119 starts the airport area and F120 ends it. In this area, the road regulations may be modified for certain traffic; follow the applicable local instructions and do not assume the sign gives unrestricted access.',
     'F119 begint het luchthavengebied en F120 beëindigt het. In dit gebied kunnen verkeersregels voor bepaald verkeer gewijzigd zijn. Volg de toepasselijke plaatselijke aanwijzingen en neem niet aan dat het bord onbeperkte toegang geeft.',
     'Check the instructions for this area.', 'Controleer de aanwijzingen voor dit gebied.', [6])

# The marking diagrams use the same rules as the corresponding signs.
for diagram_article, diagram_code, sign_code in [(72, '72.5', 'F17'), (72, '72.6', 'F18')]:
    original = next(item for item in NOTES if item['article'] == '71' and item['code'] == sign_code)
    NOTES.append({**original, 'article': str(diagram_article), 'code': diagram_code})
note('62ter', '62ter', 'Signals for regular public transport', 'Lichten voor geregeld openbaar vervoer',
     'These white bars, circles and triangles on black control regular public-transport vehicles. They are not your car’s ordinary traffic lights. Observe the signal controlling your lane and watch for trams or buses moving under their own signals.',
     'Deze witte balken, cirkels en driehoeken op zwart regelen voertuigen van geregeld openbaar vervoer. Het zijn niet de gewone verkeerslichten voor je auto. Volg het licht voor jouw rijstrook en let op trams of bussen die volgens hun eigen licht rijden.',
     'Identify which traffic the signal controls.', 'Herken voor welk verkeer het licht geldt.', [18, 22])

note(76, '76.1', 'Stop line', 'Stopstreep',
     'The transverse continuous white line marks where to stop for B5 or a traffic light. Stop before the line; do not roll forward across it while the signal requires you to wait.',
     'De witte doorlopende dwarsstreep toont waar je moet stoppen voor B5 of een verkeerslicht. Stop vóór de streep en rijd er niet over zolang het signaal je doet wachten.',
     'A stop line shows the stopping position.', 'De stopstreep bepaalt de stopplaats.', [2, 18, 19])
note(76, '76.2', 'Give-way triangles', 'Voorrangsdriehoeken',
     'The row of white triangles marks where to stop if necessary to give way under B1. A full stop is required when needed to yield safely; B1 is different from the mandatory stop at B5.',
     'De rij witte driehoeken toont waar je zo nodig stopt om volgens B1 voorrang te verlenen. Stop volledig wanneer dat nodig is om veilig voorrang te geven. B1 verschilt van de verplichte stop bij B5.',
     'Give way; stop when necessary.', 'Verleen voorrang; stop wanneer nodig.', [2, 19])
note(76, '76.3', 'Zebra crossing markings', 'Zebrapadmarkeringen',
     'These white bands identify a pedestrian crossing. At an unregulated crossing, approach at moderate speed and give way to pedestrians on it or about to enter. Do not overtake a vehicle approaching or stopped for such a crossing.',
     'Deze witte banden duiden een voetgangersoversteekplaats aan. Nader een niet-geregelde oversteekplaats met matige snelheid en geef voorrang aan voetgangers die oversteken of willen oversteken. Haal een voertuig dat zo een oversteekplaats nadert of ervoor stopt niet in.',
     'Check both pavements before the crossing.', 'Controleer beide trottoirs vóór het zebrapad.', [2, 7, 16])
note(76, '76.4', 'Cycle and moped crossing markings', 'Markeringen van een fietsoversteekplaats',
     'Two rows of white squares or parallelograms identify a crossing for cyclists and two-wheeled mopeds. Keep users already crossing safe. Do not confuse this crossing with a zebra crossing or assume every approaching cyclist has priority.',
     'Twee rijen witte vierkanten of parallellogrammen duiden een oversteekplaats voor fietsers en tweewielige bromfietsers aan. Breng gebruikers die al oversteken niet in gevaar. Verwar dit niet met een zebrapad en neem niet aan dat elke naderende fietser voorrang heeft.',
     'Identify the crossing and the applicable priority rule.', 'Herken de oversteekplaats en de toepasselijke voorrangsregel.', [2, 3, 21])
note(77, '77.1', 'Direction arrows in the lanes', 'Voorsorteringspijlen op de rijstroken',
     'Choose the lane whose arrows match your intended direction. At the junction, follow one of the directions shown in your lane; an indicator does not allow you to ignore the arrows.',
     'Kies de rijstrook met de pijlen voor jouw richting. Volg op het kruispunt een van de richtingen die jouw rijstrook aangeeft. Een richtingaanwijzer laat je de pijlen niet negeren.',
     'Choose early; follow your lane’s arrow.', 'Kies tijdig; volg de pijl van je rijstrook.', [2, 21])
note(77, '77.2', 'Lane reduction arrows', 'Rijstrookverminderingspijlen',
     'These arrows warn that fewer lanes will be available ahead. Prepare to move into an available lane safely, respecting the markings and the zipper-merging rule when traffic is heavily slowed.',
     'Deze pijlen kondigen een vermindering van het aantal rijstroken aan. Bereid je voor om veilig in een beschikbare rijstrook in te voegen, met respect voor de markeringen en de ritsregel bij sterk vertraagd verkeer.',
     'Look ahead for the narrowing and other drivers.', 'Kijk vooruit naar de versmalling en andere bestuurders.', [2, 21])
note(77, '77.4', 'Hatched area', 'Verdrijvingsvlak',
     'The parallel diagonal white stripes mark a traffic guide or hatched area. You may not drive, stop or park on these markings; use the marked traffic lane instead.',
     'De evenwijdige schuine witte strepen duiden een verkeersgeleider of verdrijvingsvlak aan. Je mag er niet op rijden, stilstaan of parkeren. Volg de rijstrook.',
     'Keep the hatched area clear.', 'Houd het verdrijvingsvlak vrij.', [2, 4, 25])
note(77, '77.6', 'Advanced cycle stopping box', 'Opstelvak voor fietsers',
     'The two stop lines and bicycle symbol identify the advanced box for cyclists and two-wheeled mopeds during red. Other drivers must stop before the first line and leave the box clear.',
     'De twee stopstrepen en het fietssymbool duiden het opstelvak aan waar fietsers en tweewielige bromfietsers tijdens rood mogen wachten. Andere bestuurders stoppen vóór de eerste streep en houden het vak vrij.',
     'Your car stops behind the first line.', 'Je auto stopt achter de eerste streep.', [2, 3, 18])

note(70, 'E11', 'Alternating parking throughout the town', 'Beurtelings parkeren in de hele bebouwde kom',
     'When E11 is mounted above the built-up-area entry sign, carriageway parking follows the odd-numbered side on days 1–15 and the even-numbered side from day 16 to the month’s end. Change sides on the period’s last day between 19:30 and 20:00. Local parking rules and parking off the carriageway are exceptions under article 26.2.',
     'Wanneer E11 boven het beginbord van de bebouwde kom staat, parkeer je op de rijbaan van de 1e tot de 15e aan de onpare huisnummers en vanaf de 16e tot het einde van de maand aan de pare huisnummers. Wissel op de laatste dag van de periode tussen 19.30 en 20.00 uur. Plaatselijke regels en parkeren buiten de rijbaan zijn uitzonderingen volgens artikel 26.2.',
     'First half: odd numbers. Second half: even numbers.', 'Eerste helft: onpare nummers. Tweede helft: pare nummers.', [26, 27])
original = next(item for item in NOTES if item['article'] == '70' and item['code'] == 'E11')
NOTES.append({**original, 'article': '26', 'code': '26.1'})
note(70, 'E11 / F1 / F1a / F1b', 'Town entry with alternating parking', 'Begin bebouwde kom met beurtelings parkeren',
     'E11 is placed above the built-up-area boundary sign to introduce alternating parking throughout that area. The silhouette F1a/F1b models are current; the old name-only F1 picture shown here was permitted only until 1 June 2015 under article 85.2. Apply the odd/even-side rules in article 26 and any local exceptions.',
     'E11 staat boven het beginbord van de bebouwde kom om beurtelings parkeren in het hele gebied in te voeren. De silhouetten F1a/F1b zijn huidige modellen; de hier nog afgebeelde oude F1 met alleen een plaatsnaam was volgens artikel 85.2 slechts tot 1 juni 2015 toegelaten. Volg de onpare/pare kanten van artikel 26 en plaatselijke uitzonderingen.',
     'Read the parking sign above the current town-entry sign.', 'Lees het parkeerbord boven het huidige kombord.', [26, 27], ['historical', 'verouderd'])

# These obsolete models remain illustrated in the consolidated source.
note(85, '85.2', 'Historical town signs — expired in 2015', 'Historische komborden — vervallen in 2015',
     'These old name-only F1/F3 models were allowed to remain only until 1 June 2015. They are retained here to explain the source’s transitional provision; learn the current F1a/F1b and F3a/F3b silhouette signs for current practice.',
     'Deze oude F1/F3 met alleen een plaatsnaam mochten slechts tot 1 juni 2015 behouden blijven. Ze staan hier om de overgangsbepaling uit de bron te verklaren. Leer voor huidige oefening de silhouetborden F1a/F1b en F3a/F3b.',
     'Historical reference, not a current sign model.', 'Historische uitleg, geen huidig bordmodel.', [], ['historical', 'obsolete', 'verouderd'])
note(85, '85.4', 'Historical blue-zone signs — expired in 2018', 'Historische blauwe-zoneborden — vervallen in 2018',
     'These old limited-parking zone models were allowed to remain only until 31 December 2018. The illustrations explain an expired transitional rule and should not be learned as the current models.',
     'Deze oude zoneborden voor beperkte parkeertijd mochten slechts tot 31 december 2018 behouden blijven. De afbeeldingen verklaren een vervallen overgangsregel en zijn geen huidige modellen om te leren.',
     'Check the current parking-zone signs instead.', 'Leer de huidige parkeerzoneborden.', [], ['historical', 'obsolete', 'verouderd'])


def resolve_notes():
    source = json.loads((ROOT / 'dist/wegcode-visuals-raw.json').read_text(encoding='utf-8'))
    rows = source['items'] if isinstance(source, dict) else source
    results = []
    unresolved = []
    for original in NOTES:
        item = dict(original)
        article = item.pop('article')
        code = item.pop('code')
        actual_code, _, variant = code.partition('|')
        actual_code = actual_code.replace(' en ', ' / ')
        candidates = [r for r in rows if str(r.get('article')) == article and
                      str(r.get('code') or '').casefold() == actual_code.casefold()]
        if not candidates and actual_code[0].isdigit():
            candidates = [r for r in rows if str(r.get('article')) == article and
                          (r.get('provision') == actual_code or
                           r.get('id') == f"wv-{article}-{actual_code.replace('.', '-')}" or
                           r.get('anchor', '').removeprefix('#') == actual_code)]
        if variant:
            region = 'Brussels' if variant == 'brussels' else 'Vlaams'
            candidates = [r for r in candidates if region in r.get('officialNl', '')]
        if not candidates:
            unresolved.append((article, code))
            continue
        # Multiple pictures in one provision share the authored teaching note.
        for row in candidates:
            candidate = dict(item)
            candidate['id'] = row['id']
            candidate['keywords'] = list(dict.fromkeys([actual_code, *candidate['keywords']]))
            results.append(candidate)
    if unresolved:
        raise ValueError(f'Unresolved visual notes: {unresolved}')
    if len({r['id'] for r in results}) != len(results):
        raise ValueError('A visual received more than one teaching note')
    return results


def complete_notes():
    results = resolve_notes()
    for filename in ('wegcode-learning-signs.json', 'wegcode-learning-information.json',
                     'wegcode-learning-rules.json'):
        results.extend(json.loads((ROOT / 'scripts' / filename).read_text(encoding='utf-8')))
    source = json.loads((ROOT / 'dist/wegcode-visuals-raw.json').read_text(encoding='utf-8'))
    rows = source['items'] if isinstance(source, dict) else source
    expected = {row['id'] for row in rows}
    actual = {note['id'] for note in results}
    if len(actual) != len(results):
        raise ValueError('A visual received more than one teaching note')
    if actual != expected:
        raise ValueError(f'Incomplete bilingual catalogue: missing {sorted(expected - actual)}, '
                         f'unknown {sorted(actual - expected)}')
    return results


if __name__ == '__main__':
    result = complete_notes()
    destination = ROOT / 'scripts/wegcode-learning.json'
    destination.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'Wrote {len(result)} bilingual visual learning notes to {destination}')
